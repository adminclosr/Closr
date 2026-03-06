import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { createClient, LiveTranscriptionEvents } from '@deepgram/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Webhook } from 'svix';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { google } from 'googleapis';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  maxHttpBufferSize: 1e8
});

const PORT = process.env.PORT || 3001;

// Clients Initialization
const deepgram = createClient(process.env.DEEPGRAM_API_KEY);
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const supabaseAdmin = createSupabaseClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/api/google/callback'
);

app.use(cors());

// Clerk Webhook (Must be before express.json to parse raw body)
app.post('/api/webhooks/clerk', express.raw({ type: 'application/json' }), async (req, res) => {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error('Missing CLERK_WEBHOOK_SECRET in .env');
    return res.status(500).json({ error: 'Server misconfiguration' });
  }

  const payload = req.body;
  const headers = req.headers;

  const svix_id = headers["svix-id"];
  const svix_timestamp = headers["svix-timestamp"];
  const svix_signature = headers["svix-signature"];

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return res.status(400).json({ error: 'Missing svix headers' });
  }

  const wh = new Webhook(WEBHOOK_SECRET);
  let evt;

  try {
    evt = wh.verify(payload, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    });
  } catch (err) {
    console.error('Error verifying webhook:', err.message);
    return res.status(400).json({ error: 'Invalid signature' });
  }

  const eventType = evt.type;
  console.log(`📦 Clerk Webhook recebido: ${eventType}`);

  if (eventType === 'user.created' || eventType === 'user.updated') {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data;
    const email = email_addresses && email_addresses.length > 0 ? email_addresses[0].email_address : '';
    const name = `${first_name || ''} ${last_name || ''}`.trim() || 'Usuário CLOSR';

    // 1. Upsert em public.users (garante que ele exista pro RLS)
    const { error: userError } = await supabaseAdmin
      .from('users')
      .upsert({
        id: id,
        email: email,
        name: name,
        avatar_url: image_url || ''
      });

    if (userError) {
      console.error('❌ Erro salvando usuário no Supabase:', userError);
      return res.status(500).json({ error: 'Supabase Database Error' });
    }

    // 2. Se for novo usuário, criar um Profile em branco
    if (eventType === 'user.created') {
      const { error: profileError } = await supabaseAdmin
        .from('profiles')
        .insert({
          user_id: id,
          nome: name
        });

      if (profileError) {
        console.error('❌ Erro ao criar profile no Supabase:', profileError);
      } else {
        console.log(`✅ Novo usuário & perfil criados com sucesso: ${email}`);
      }
    }
  }

  res.status(200).json({ success: true });
});

app.use(express.json());

// Helper for Gemini Suggestions
async function getAiCoachSuggestion(contextHistory) {
  console.log('--- GEMINI DEBUG: Iniciando chamada à API ---');
  console.log('--- GEMINI DEBUG: Histórico enviado:', contextHistory.substring(0, 200), '...');
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `
Você é um treinador de vendas B2B de elite (Copilot) acompanhando uma call ao vivo em tempo real.
Abaixo está o histórico recente da conversa. "Vendedor" é quem você deve orientar. "Cliente" é o prospect.

HISTÓRICO RECENTE:
${contextHistory}

O seu foco principal é em Vendas B2B de Alta Performance e Metodologias Ágeis (como SPIN Selling ou BANT). Você entende perfeitamente termos como SDR, BDR, Closer, Churn, Pipeline, LTV, MQL/SQL e sabe como usá-los para guiar o vendedor.
Sua missão: Forneça a melhor PRÓXIMA AÇÃO ou DICA para o Vendedor com base no contexto ATUAL.
- Rapport/Quebra-gelo: Sugira ganchos baseados no que o cliente disse.
- Investigação: Sugira perguntas para descobrir o "Budget" ou a "Autoridade".
- Proposta/Fechamento: Se o cliente citar Churn ou custo, foque em ROI e valor agregado.
- Objeção: Forneça o script exata para desarmar a resistência.

Responda APENAS em formato JSON com a seguinte estrutura e NADA MAIS:
{
  "estrategia": "NOME DA TÉCNICA (Ex: Rapport, Sondagem, Reversão)",
  "sugestao": "Orientação tática direta, focada em converter o Lead.",
  "frasesSugeridas": ["Fala exata sugerida 1", "Fala exata sugerida 2"]
}

Seja um copiloto agressivo (mas educado) focado em fechamento. Língua: Português do Brasil.
`;

    console.log('--- GEMINI DEBUG: Chamando model.generateContent() ---');
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    console.log('--- GEMINI DEBUG: Resposta bruta:', text.substring(0, 300));

    // Tenta primeiro parsear diretamente
    try {
      const jsonStr = text.replace(/```json/gi, '').replace(/```/gi, '').trim();
      const parsed = JSON.parse(jsonStr);
      console.log('--- GEMINI DEBUG: JSON parseado com sucesso! ---');
      return parsed;
    } catch (parseError) {
      console.error('Falha ao parsear JSON, usando fallback:', parseError.message);
      return {
        estrategia: "AÇÃO ESTRATÉGICA",
        sugestao: text.substring(0, 150).replace(/\n/g, ' '),
        frasesSugeridas: ["Continue investigando as dores.", "Qualifique o interesse atual."]
      };
    }
  } catch (error) {
    console.error('❌ GEMINI API ERROR:', error.message || error);
    return null;
  }
}

// Socket.io for Real-time Transcription + Persistence
io.on('connection', (socket) => {
  console.log('✅ Cliente conectado para transcrição');

  let dgConnection = null;
  let keepAliveInterval = null;
  let conversationHistory = []; // Buffer de contexto para Gemini
  let fullTranscript = [];      // Transcrição completa para análise pós-call
  let transcriptionBuffer = []; // Buffer para batch insert no Supabase
  let currentCallId = null;     // ID da call ativa no Supabase
  let currentUserId = null;     // ID do usuário (Clerk)
  let callStartTime = null;     // Timestamp de início

  // Flush: Salva as transcrições acumuladas no Supabase (batch insert)
  async function flushTranscriptions() {
    if (transcriptionBuffer.length === 0 || !currentCallId) return;

    const batch = transcriptionBuffer.map(item => ({
      call_id: currentCallId,
      speaker: item.speaker,
      text: item.text,
      timestamp_seconds: item.timestamp_seconds
    }));

    transcriptionBuffer = []; // Limpa o buffer antes do insert

    try {
      const { error } = await supabaseAdmin
        .from('transcriptions')
        .insert(batch);
      if (error) console.error('❌ Erro ao salvar transcrições em batch:', error);
    } catch (err) {
      console.error('❌ Erro no flush de transcrições:', err.message);
    }
  }

  socket.on('start-transcription', async (payload) => {
    const userId = payload?.userId;
    currentUserId = userId;
    callStartTime = new Date();

    console.log(`🎤 Iniciando transcrição para user: ${userId || 'anônimo'}...`);

    // Reseta buffers
    conversationHistory = [];
    fullTranscript = [];
    transcriptionBuffer = [];
    currentCallId = null;

    // 1. Criar a Call no Supabase (se tiver userId)
    if (userId) {
      try {
        const { data, error } = await supabaseAdmin
          .from('calls')
          .insert({
            user_id: userId,
            context_id: payload?.contextId || null,
            started_at: callStartTime.toISOString(),
            status: 'Em andamento'
          })
          .select('id')
          .single();

        if (error) {
          console.error('❌ Erro ao criar call no Supabase:', error);
        } else {
          currentCallId = data.id;
          console.log(`📞 Call criada no Supabase: ${currentCallId}`);
          socket.emit('call-created', { callId: currentCallId });
        }
      } catch (err) {
        console.error('❌ Erro ao criar call:', err.message);
      }
    }

    // 2. Conectar ao Deepgram
    dgConnection = deepgram.listen.live({
      model: "nova-2",
      language: "pt-BR",
      smart_format: true,
      punctuate: true,
      dictation: true,
      interim_results: true,
      utterance_end_ms: 1000,
      multichannel: true,
      keywords: [
        "Maíra:2", "Itaú:2", "Jackson:2",
        "Churn:3", "Closer:3", "SDR:3", "BDR:3", "Lead:2", "Pipeline:3",
        "CRM:2", "Upsell:2", "Cross-sell:2", "LTV:2", "CAC:2", "ROI:2",
        "Prospect:2", "Outbound:2", "Inbound:2", "MQL:3", "SQL:3"
      ],
      replace: [
        "Itau:Itaú",
        "cartao:cartão",
        "beneficios:benefícios",
        "seguranca:segurança",
        "shurn:churn",
        "clozer:closer",
        "esse de erre:SDR",
        "be de erre:BDR",
        "pipelaine:pipeline",
        "lid:lead",
        "em que ele:MQL",
        "esse que ele:SQL"
      ]
    });

    dgConnection.on(LiveTranscriptionEvents.Open, () => {
      console.log("🟢 Deepgram conectado e ouvindo!");
      socket.emit('dg-open');

      keepAliveInterval = setInterval(() => {
        if (dgConnection) dgConnection.keepAlive();
      }, 10000);
    });

    dgConnection.on(LiveTranscriptionEvents.Transcript, async (data) => {
      const channel = data.channel_index ? data.channel_index[0] : 0;
      const transcript = data.channel?.alternatives?.[0]?.transcript;

      if (transcript && transcript.trim().length > 0) {
        console.log(`📝 [CH${channel}] [${data.is_final ? 'FINAL' : 'parcial'}]: ${transcript}`);

        socket.emit('transcript-update', {
          text: transcript,
          isFinal: data.is_final,
          channel: channel
        });

        if (data.is_final && transcript.length > 5) {
          const speaker = channel === 0 ? "Vendedor" : "Cliente";
          const elapsedSeconds = Math.floor((Date.now() - callStartTime.getTime()) / 1000);

          // Buffer para Gemini (janela deslizante de 15 mensagens)
          conversationHistory.push(`${speaker}: ${transcript}`);
          if (conversationHistory.length > 15) conversationHistory.shift();

          // Buffer completo para análise pós-call
          fullTranscript.push({ speaker, text: transcript, timestamp_seconds: elapsedSeconds });

          // Buffer para batch insert no Supabase (a cada 5 frases)
          transcriptionBuffer.push({ speaker, text: transcript, timestamp_seconds: elapsedSeconds });
          if (transcriptionBuffer.length >= 5) {
            flushTranscriptions();
          }

          // Trigger Gemini Coach
          const isTriggerPoint = (transcript.length > 25) || (conversationHistory.length % 3 === 0);
          if (isTriggerPoint) {
            console.log('🤖 Gerando sugestão contextual do Gemini...');
            const historyString = conversationHistory.join('\n');
            const suggestion = await getAiCoachSuggestion(historyString);
            if (suggestion) {
              console.log('💡 Sugestão gerada:', suggestion.estrategia);
              socket.emit('ai-suggestion', suggestion);
            }
          }
        }
      }
    });

    dgConnection.on(LiveTranscriptionEvents.Error, (err) => {
      console.error('❌ Deepgram error:', err);
    });

    dgConnection.on(LiveTranscriptionEvents.Close, () => {
      console.log('🔴 Deepgram desconectado');
      if (keepAliveInterval) clearInterval(keepAliveInterval);
    });
  });

  socket.on('audio-chunk', (chunk) => {
    if (dgConnection) {
      try {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        dgConnection.send(buffer);
      } catch (err) {
        console.error('Erro ao enviar áudio:', err.message);
      }
    }
  });

  socket.on('stop-transcription', async (payload) => {
    console.log('⏹️ Parando transcrição e gerando análise...');

    // 1. Parar Deepgram
    if (keepAliveInterval) clearInterval(keepAliveInterval);
    if (dgConnection) {
      dgConnection.requestClose();
      dgConnection = null;
    }

    // 2. Flush final das transcrições pendentes
    await flushTranscriptions();

    // 3. Calcular duração
    const durationSeconds = payload?.duration || (callStartTime ? Math.floor((Date.now() - callStartTime.getTime()) / 1000) : 0);

    // 4. Se não tiver call no Supabase, avisar e sair
    if (!currentCallId) {
      console.log('⚠️ Nenhuma call ativa no Supabase para finalizar.');
      socket.emit('call-ended', { callId: null });
      return;
    }

    // 5. Gerar análise pós-call via Gemini (se tiver transcrição)
    let analysis = null;
    if (fullTranscript.length > 3) {
      try {
        const transcriptText = fullTranscript.map(t => `${t.speaker}: ${t.text}`).join('\n');
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
Você é um analista de performance de vendas B2B de elite. Analise a transcrição abaixo de uma call de vendas e gere uma avaliação completa.

TRANSCRIÇÃO COMPLETA:
${transcriptText}

DURAÇÃO: ${durationSeconds} segundos

Responda APENAS em JSON válido com esta estrutura:
{
  "score": 75,
  "sentimento": "Positivo",
  "taxa_vendedor": 55,
  "taxa_cliente": 45,
  "conversao_estimada": 60,
  "pontos_fortes": ["Ponto forte 1", "Ponto forte 2", "Ponto forte 3"],
  "oportunidades": ["Oportunidade 1", "Oportunidade 2"],
  "proximos_passos": ["Passo 1", "Passo 2", "Passo 3"],
  "moment_tags": [
    {"tipo": "objecao", "timestamp": 45, "descricao": "Cliente questionou preço"},
    {"tipo": "insight", "timestamp": 120, "descricao": "Vendedor usou prova social"}
  ]
}

Regras:
- score: de 0 a 100 (performance geral do vendedor)
- sentimento: "Positivo", "Neutro" ou "Negativo"
- taxa_vendedor/taxa_cliente: % de fala de cada um (soma = 100)
- conversao_estimada: chance de fechar o deal (0-100)
- pontos_fortes: coisas que o vendedor fez bem
- oportunidades: onde ele pode melhorar
- proximos_passos: ações concretas após a call
- moment_tags: momentos-chave com timestamp, tipo pode ser: "objecao", "insight", "fechamento", "rapport", "dor"

Língua: Português do Brasil.
`;

        console.log('🧠 Gemini gerando análise pós-call...');
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text().replace(/```json/gi, '').replace(/```/gi, '').trim();
        analysis = JSON.parse(text);
        console.log(`✅ Análise gerada! Score: ${analysis.score}, Sentimento: ${analysis.sentimento}`);
      } catch (err) {
        console.error('❌ Erro na análise pós-call:', err.message);
        analysis = {
          score: 50,
          sentimento: "Neutro",
          taxa_vendedor: 50,
          taxa_cliente: 50,
          conversao_estimada: 30,
          pontos_fortes: ["Call realizada com sucesso"],
          oportunidades: ["Análise automática indisponível"],
          proximos_passos: ["Revisar a transcrição manualmente"],
          moment_tags: []
        };
      }
    }

    // 6. Atualizar a Call no Supabase com duração + score + sentimento
    try {
      const updateData = {
        ended_at: new Date().toISOString(),
        duration_seconds: durationSeconds,
        status: 'Follow-up'
      };

      if (analysis) {
        updateData.score = analysis.score;
        updateData.sentimento = analysis.sentimento;
        updateData.taxa_vendedor = analysis.taxa_vendedor;
        updateData.taxa_cliente = analysis.taxa_cliente;
        updateData.conversao_estimada = analysis.conversao_estimada;
      }

      const { error: updateError } = await supabaseAdmin
        .from('calls')
        .update(updateData)
        .eq('id', currentCallId);

      if (updateError) console.error('❌ Erro ao atualizar call:', updateError);
      else console.log(`📊 Call ${currentCallId} atualizada com score ${analysis?.score || 'N/A'}`);
    } catch (err) {
      console.error('❌ Erro ao atualizar call:', err.message);
    }

    // 7. Salvar análise na tabela call_analyses (upsert para idempotência)
    if (analysis && currentCallId) {
      try {
        const { error: analysisError } = await supabaseAdmin
          .from('call_analyses')
          .upsert({
            call_id: currentCallId,
            pontos_fortes: analysis.pontos_fortes,
            oportunidades: analysis.oportunidades,
            proximos_passos: analysis.proximos_passos,
            moment_tags: analysis.moment_tags || []
          }, { onConflict: 'call_id' });

        if (analysisError) console.error('❌ Erro ao salvar análise:', analysisError);
        else console.log('📋 Análise pós-call salva com sucesso!');
      } catch (err) {
        console.error('❌ Erro ao salvar análise:', err.message);
      }
    }

    // 8. Emitir evento para o frontend navegar para a análise
    socket.emit('call-ended', {
      callId: currentCallId,
      analysis: analysis
    });

    console.log(`🏁 Call ${currentCallId} finalizada com sucesso!`);

    // Reset state
    currentCallId = null;
    currentUserId = null;
    callStartTime = null;
    fullTranscript = [];
    conversationHistory = [];
  });

  socket.on('disconnect', () => {
    if (keepAliveInterval) clearInterval(keepAliveInterval);
    if (dgConnection) {
      dgConnection.requestClose();
      dgConnection = null;
    }
    console.log('👋 Cliente desconectado');
  });
});

// API Routes
app.post('/api/coach', async (req, res) => {
  try {
    const { transcricao } = req.body;
    const suggestion = await getAiCoachSuggestion(transcricao);
    res.json(suggestion || { error: 'Falha ao gerar sugestão' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/analyze', async (req, res) => {
  try {
    const { transcricao } = req.body;
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `Analise a transcrição desta call de vendas: "${transcricao}". Forneça um score de 0 a 100, sentimento predominante, pontos fortes, oportunidades e próximos passos. Responda em JSON.`;
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const jsonStr = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    res.json(JSON.parse(jsonStr));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/calendar/today', async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: 'Missing userId' });
    }

    // 1. Check if user has connected Google Calendar
    const { data: connection, error: connError } = await supabaseAdmin
      .from('calendar_connections')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (connError || !connection || !connection.google_access_token) {
      return res.json({ connected: false, events: [], totalCalls: 0, pendingCalls: 0, completedCalls: 0 });
    }

    // 2. Setup Google Auth Client
    const authClient = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    authClient.setCredentials({
      access_token: connection.google_access_token,
      refresh_token: connection.google_refresh_token,
      expiry_date: new Date(connection.google_token_expiry).getTime()
    });

    // Handle token refresh automatically if needed
    authClient.on('tokens', async (tokens) => {
      if (tokens.refresh_token) {
        await supabaseAdmin
          .from('calendar_connections')
          .update({
            google_access_token: tokens.access_token,
            google_refresh_token: tokens.refresh_token,
            google_token_expiry: new Date(tokens.expiry_date).toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('user_id', userId);
      } else {
        await supabaseAdmin
          .from('calendar_connections')
          .update({
            google_access_token: tokens.access_token,
            google_token_expiry: new Date(tokens.expiry_date).toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('user_id', userId);
      }
    });

    const calendar = google.calendar({ version: 'v3', auth: authClient });

    // 3. Get events for specific date or today
    const targetDate = req.query.date ? new Date(req.query.date) : new Date();

    // Configura startOfDay e endOfDay baseados no timezone do usuário ou timezone local do server
    // Como a API do Google retorna UTC, precisamos garantir que o range cubra o dia inteiro
    // Criar um data range com a mesma data do query (targetDate), começando na meia noite
    const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 0, 0, 0, 0);
    const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 23, 59, 59, 999);

    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin: startOfDay.toISOString(),
      timeMax: endOfDay.toISOString(),
      maxResults: 50,
      singleEvents: true,
      orderBy: 'startTime',
    });

    const events = response.data.items || [];

    // Map to frontend format
    const formattedEvents = events.map(event => {
      const start = new Date(event.start.dateTime || event.start.date);
      const end = new Date(event.end.dateTime || event.end.date);
      const durationMin = Math.round((end.getTime() - start.getTime()) / 60000);

      let platform = 'Outro';
      if (event.hangoutLink) platform = 'Google Meet';
      else if (event.location && event.location.toLowerCase().includes('zoom')) platform = 'Zoom';
      else if (event.location && event.location.toLowerCase().includes('teams')) platform = 'Teams';

      return {
        id: event.id,
        title: event.summary || 'Agendamento sem título',
        startTime: start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }),
        isPast: end < new Date(),
        isNext: start > new Date() && start.getTime() - new Date().getTime() < 3600000, // Starts in < 1h
        platform,
        link: event.hangoutLink || event.location || null,
        durationOptions: `${durationMin} min`,
        rawStart: start.toISOString(),
      };
    });

    res.json({
      connected: true,
      events: formattedEvents,
      totalCalls: formattedEvents.length,
      pendingCalls: formattedEvents.filter(e => !e.isPast).length,
      completedCalls: formattedEvents.filter(e => e.isPast).length
    });

  } catch (error) {
    console.error('Error fetching calendar events:', error);
    res.status(500).json({ connected: false, error: 'Failed to fetch calendar' });
  }
});

// REPORTS API ROUTES (MOCK)
app.get('/api/reports/individual', async (req, res) => {
  res.json({
    avg_score: 82, close_rate: 47, total_calls: 34, avg_duration: 22,
    avg_talk_ratio: { you: 58, client: 42 },
    score_over_time: [
      { week: 'Sem 1', score: 74, calls: 8 }, { week: 'Sem 2', score: 78, calls: 9 },
      { week: 'Sem 3', score: 85, calls: 10 }, { week: 'Sem 4', score: 82, calls: 7 },
    ],
    action_usage: [
      { action: 'Contornar Objeção', icon: '🛡️', count: 42 },
      { action: 'Sugerir Pergunta', icon: '❓', count: 28 },
      { action: 'Tentar Fechamento', icon: '🤝', count: 21 },
      { action: 'Resumir Dores', icon: '📋', count: 14 },
    ],
    recent_calls: []
  });
});

// GOOGLE CALENDAR OAUTH ROUTES
app.get('/api/google/auth', (req, res) => {
  const { userId, orgId } = req.query;
  if (!userId || !orgId) {
    return res.status(400).json({ error: 'Missing userId or orgId' });
  }

  const scopes = ['https://www.googleapis.com/auth/calendar.readonly'];

  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: scopes,
    state: JSON.stringify({ userId, orgId })
  });

  res.redirect(url);
});

app.get('/api/google/callback', async (req, res) => {
  const { code, state } = req.query;

  if (!code || !state) {
    return res.status(400).send('Invalid request: missing code or state');
  }

  try {
    const { userId, orgId } = JSON.parse(state);
    const { tokens } = await oauth2Client.getToken(code);

    // Save tokens in Supabase
    const { error } = await supabaseAdmin
      .from('calendar_connections')
      .upsert({
        user_id: userId,
        organization_id: orgId,
        google_access_token: tokens.access_token,
        google_refresh_token: tokens.refresh_token || '',
        google_token_expiry: new Date(tokens.expiry_date).toISOString(),
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });

    if (error) throw error;

    // Redirect back to dashboard Agenda
    res.redirect('http://localhost:5173/agenda?status=connected');
  } catch (error) {
    console.error('Error during Google Auth callback:', error);
    res.redirect('http://localhost:5173/agenda?status=error');
  }
});

// Serve frontend in production
app.use(express.static(path.join(__dirname, 'client/dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/dist', 'index.html'));
});

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

