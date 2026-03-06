import React, { useState, useEffect, useRef, useCallback } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { Mic, Activity, Phone, Pause, Monitor, Compass, Quote, Calendar, ClipboardList, Mail, Play, AlertTriangle, Maximize2, Settings as SettingsIcon, ChevronDown, ChevronUp, X, Check, Mic2, ScreenShare, Loader2, Pin, Send, PhoneForwarded } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/common/Toast';
import { io } from 'socket.io-client';
import { useUser } from '@clerk/react';

export default function LiveCall() {
    const navigate = useNavigate();
    const toast = useToast();
    const { user } = useUser();
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [currentCallId, setCurrentCallId] = useState(null);
    const [modalOpen, setModalOpen] = useState(true);
    const [callState, setCallState] = useState('INATIVO');
    const [timer, setTimer] = useState(0);
    const [isActionsOpen, setIsActionsOpen] = useState(true);
    const scrollRef = useRef(null);
    const videoRef = useRef(null);
    const screenStreamRef = useRef(null);
    const micStreamRef = useRef(null);
    const socketRef = useRef(null);
    const mediaRecorderRef = useRef(null);

    const [screenStream, setScreenStream] = useState(null);
    const [micStream, setMicStream] = useState(null);
    const [audioDevices, setAudioDevices] = useState([]);
    const [selectedMicId, setSelectedMicId] = useState('');
    const [screenLabel, setScreenLabel] = useState('Tela capturada');
    const [activeModal, setActiveModal] = useState(null);
    const [permissionsOpen, setPermissionsOpen] = useState(false);
    const [followUpDate, setFollowUpDate] = useState('');
    const [demoDate, setDemoDate] = useState('');
    const [pinnedPhrase, setPinnedPhrase] = useState(null);
    const [scheduleModal, setScheduleModal] = useState(null); // 'followup' | 'demo' | null
    const [scheduleDate, setScheduleDate] = useState('');
    const [scheduleTime, setScheduleTime] = useState('10:00');

    const [transcript, setTranscript] = useState([]);
    const [aiSuggestion, setAiSuggestion] = useState({
        estrategia: 'AGUARDANDO CONVERSA...',
        sugestao: 'A IA está ouvindo a call. Assim que uma objeção ou momento chave for detectado, as dicas aparecerão aqui.',
        frasesSugeridas: []
    });

    const [talkRatio, setTalkRatio] = useState({ you: 50, client: 50 });

    // Initialize Socket — runs once on mount
    useEffect(() => {
        const socket = io('http://localhost:3001');
        socketRef.current = socket;

        socket.on('connect', () => console.log('Socket conectado ao servidor'));
        socket.on('connect_error', (err) => console.error('Socket erro:', err));

        socket.on('transcript-update', (data) => {
            if (data.isFinal) {
                setTranscript(prev => {
                    const speaker = data.channel === 0 ? 'Você' : 'Cliente';
                    const newMsg = {
                        id: Date.now() + Math.random(),
                        speaker: speaker,
                        text: data.text,
                        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    };
                    const updated = [...prev, newMsg];
                    // Mantém apenas as últimas 4 mensagens para dar o efeito de não acumular
                    return updated.slice(-4);
                });
            }
        });

        socket.on('ai-suggestion', (suggestion) => {
            setAiSuggestion(suggestion);
        });

        socket.on('call-created', (data) => {
            console.log('📞 Call criada:', data.callId);
            setCurrentCallId(data.callId);
        });

        socket.on('call-ended', (data) => {
            console.log('🏁 Call finalizada:', data);
            setIsAnalyzing(false);
            if (data?.callId) {
                navigate(`/calls/${data.callId}`);
            } else {
                navigate('/calls');
            }
        });

        return () => {
            // Cleanup only on full unmount
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
            }
            socket.emit('stop-transcription');
            socket.disconnect();
        };
    }, []);

    useEffect(() => {
        let interval;
        if (callState === 'IA OUVINDO' || callState === 'SÓ MICROFONE') {
            interval = setInterval(() => setTimer(t => t + 1), 1000);
        }
        return () => clearInterval(interval);
    }, [callState]);

    const enumerateAudioDevices = useCallback(async () => {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const mics = devices.filter(d => d.kind === 'audioinput' && d.deviceId);
            setAudioDevices(mics);
            if (mics.length > 0) {
                setSelectedMicId(prev => prev || mics[0].deviceId);
            }
        } catch (e) {
            console.error('Failed to enumerate devices:', e);
        }
    }, []);

    useEffect(() => {
        enumerateAudioDevices();
        navigator.mediaDevices.addEventListener('devicechange', enumerateAudioDevices);
        return () => {
            navigator.mediaDevices.removeEventListener('devicechange', enumerateAudioDevices);
        };
    }, [enumerateAudioDevices]);

    const startRecording = (stream) => {
        if (!socketRef.current) return;

        console.log('Solicitando transcrição ao servidor...');
        socketRef.current.emit('start-transcription', {
            userId: user?.id || null,
            contextId: null
        });

        // Esperar o Deepgram estar pronto antes de enviar áudio
        socketRef.current.once('dg-open', () => {
            console.log('✅ Deepgram pronto! Iniciando gravação...');

            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'audio/webm;codecs=opus'
            });

            mediaRecorder.ondataavailable = async (event) => {
                if (event.data.size > 0 && socketRef.current?.connected) {
                    const arrayBuffer = await event.data.arrayBuffer();
                    socketRef.current.emit('audio-chunk', arrayBuffer);
                }
            };

            mediaRecorder.start(250);
            mediaRecorderRef.current = mediaRecorder;
            console.log('🎙️ Gravação iniciada, enviando áudio...');
        });
    };

    const requestMic = async (deviceId) => {
        try {
            if (micStreamRef.current) {
                micStreamRef.current.getTracks().forEach(t => t.stop());
            }
            const constraints = { audio: deviceId ? { deviceId: { exact: deviceId } } : true };
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            micStreamRef.current = stream;
            setMicStream(stream);
            await enumerateAudioDevices();
            return stream;
        } catch (err) {
            console.error('Mic access failed:', err);
            toast('⚠️ Não foi possível acessar o microfone', 'warning');
            return null;
        }
    };

    const startCall = async () => {
        try {
            // 1. Capture Screen/System Audio
            const displayStream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: true,
            });
            screenStreamRef.current = displayStream;
            setScreenStream(displayStream);

            // 2. Capture Mic
            const micStream = await requestMic(selectedMicId || undefined);

            // 3. Mix Audio (Mic + System) em Multicanal Estéreo
            const audioCtx = new AudioContext();
            const destination = audioCtx.createMediaStreamDestination();
            destination.channelCount = 2; // Estéreo para separar áudios

            const merger = audioCtx.createChannelMerger(2);
            merger.connect(destination);

            if (micStream) {
                const micSource = audioCtx.createMediaStreamSource(micStream);
                // Vendedor no Canal 0 (Esquerdo)
                micSource.connect(merger, 0, 0);
            }

            if (displayStream.getAudioTracks().length > 0) {
                const systemSource = audioCtx.createMediaStreamSource(displayStream);
                // Cliente no Canal 1 (Direito)
                systemSource.connect(merger, 0, 1);
            } else {
                toast('⚠️ Áudio do sistema não compartilhado. A IA só ouvirá você.', 'warning');
            }

            // Create merged stream for recording
            const mixedStream = new MediaStream([
                ...displayStream.getVideoTracks(),
                ...destination.stream.getAudioTracks()
            ]);

            // Detect screen label
            const vTrack = displayStream.getVideoTracks()[0];
            if (vTrack) {
                setScreenLabel(vTrack.label || 'Tela capturada');
                vTrack.onended = () => {
                    setCallState('SÓ MICROFONE');
                };
            }

            if (videoRef.current) {
                videoRef.current.srcObject = displayStream;
            }

            // Start sending to Deepgram
            startRecording(destination.stream);

            setModalOpen(false);
            setCallState('IA OUVINDO');
            toast('🚀 IA conectada e ouvindo a call!', 'success');
        } catch (err) {
            console.error('Start call failed:', err);
            toast('❌ Erro ao iniciar compartilhamento', 'danger');
        }
    };

    const handleMicChange = async (newDeviceId) => {
        setSelectedMicId(newDeviceId);
        if (callState !== 'INATIVO') {
            await requestMic(newDeviceId);
            toast('🎙️ Microfone alterado!', 'success');
        }
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-[var(--bg-base)]">
            {/* PRE-CALL MODAL */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 fade-in">
                    <Card className="max-w-xl w-full flex flex-col items-center">
                        <Monitor size={48} className="text-blue-500 mb-6" />
                        <h2 className="text-2xl font-sora font-bold mb-8 text-center text-white">Pronto para começar?</h2>

                        <div className="w-full space-y-4 mb-8">
                            <div className="bg-[var(--bg-panel)] p-4 rounded-xl border border-[var(--border)] relative">
                                <div className="absolute top-4 left-4 w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-sm font-bold text-white">1</div>
                                <div className="pl-10">
                                    <h4 className="font-bold mb-1 text-white">Selecione a tela da chamada</h4>
                                    <p className="text-sm text-[var(--text-2)]">Selecione a janela onde está ocorrendo a reunião.</p>
                                </div>
                            </div>
                            <div className="bg-[var(--bg-panel)] p-4 rounded-xl border border-[var(--border)] relative border-l-4 border-l-amber-500">
                                <div className="absolute top-4 left-4 w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center text-sm font-bold text-white">2</div>
                                <div className="pl-10">
                                    <h4 className="font-bold mb-1 text-white">Marque 'Compartilhar áudio do sistema'</h4>
                                    <p className="text-sm text-amber-500 bg-amber-500/10 inline-block px-2 py-1 flex items-center gap-1 rounded mt-2">⚠️ Obrigatório para a IA ouvir o cliente</p>
                                </div>
                            </div>
                        </div>

                        <Button className="w-full mb-3" size="lg" onClick={startCall}>✅ Iniciar Coach em Tempo Real</Button>
                    </Card>
                </div>
            )}

            {/* HEADER BAR */}
            <header className="flex-none h-16 border-b border-[var(--border)] bg-[#080C14] flex items-center justify-between px-6 z-10 shadow-sm">
                <div className="flex items-center gap-4 w-1/3">
                    {callState === 'IA OUVINDO' ? (
                        <div className="flex items-center gap-2 bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1.5 rounded-full text-xs font-bold animate-pulse-ring"><Activity size={14} /> IA OUVINDO</div>
                    ) : (
                        <div className="flex items-center gap-2 bg-gray-500/20 text-gray-400 border border-gray-500/30 px-3 py-1.5 rounded-full text-xs font-bold"><Mic size={14} /> {callState}</div>
                    )}
                    <div className="w-px h-6 bg-[var(--border)] hidden md:block"></div>
                    <span className="font-medium text-lg hidden md:block text-white">Sales Trainer AI</span>
                </div>

                <div className="w-1/3 flex items-center justify-center gap-3">
                    <span className="font-mono text-2xl font-bold text-white tracking-wider">
                        {formatTime(timer)}
                    </span>
                </div>

                <div className="w-1/3 flex items-center justify-end gap-3">
                    <Button
                        variant="danger"
                        className="font-bold tracking-tight px-6"
                        disabled={isAnalyzing}
                        onClick={() => {
                            if (isAnalyzing) return;
                            setIsAnalyzing(true);
                            setCallState('ANALISANDO');
                            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                                mediaRecorderRef.current.stop();
                            }
                            if (screenStreamRef.current) {
                                screenStreamRef.current.getTracks().forEach(t => t.stop());
                            }
                            if (micStreamRef.current) {
                                micStreamRef.current.getTracks().forEach(t => t.stop());
                            }
                            socketRef.current?.emit('stop-transcription', { duration: timer });
                            toast('🧠 Gerando análise pós-call...', 'success');
                        }}
                    >
                        {isAnalyzing ? (
                            <><Loader2 size={16} className="animate-spin" /> Analisando...</>
                        ) : (
                            'Encerrar'
                        )}
                    </Button>
                </div>
            </header>

            {/* MAIN TWO-COLUMN LAYOUT */}
            <main className="flex-1 flex overflow-hidden">
                {/* LEFT COLUMN: TRANSCRIPT */}
                <section className="w-[55%] border-r border-[var(--border)] flex flex-col bg-[var(--bg-base)]">
                    <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6" ref={scrollRef}>
                        {screenStream && (
                            <div className="flex gap-3 flex-shrink-0" style={{ height: '160px' }}>
                                <div className="w-1/2 rounded-xl overflow-hidden border border-[var(--border)] bg-black relative shadow-lg">
                                    <video ref={videoRef} autoPlay muted className="w-full h-full object-cover" />
                                    <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-red-500/80 backdrop-blur-sm px-2 py-0.5 rounded-full text-[10px] font-bold text-white">
                                        AO VIVO
                                    </div>
                                </div>
                                <div className="w-1/2 flex flex-col gap-3">
                                    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-3 flex-1 flex flex-col justify-center">
                                        <label className="text-[10px] font-bold text-[var(--text-muted)] uppercase mb-1">Microfone</label>
                                        <select value={selectedMicId} onChange={(e) => handleMicChange(e.target.value)} className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded-lg px-3 py-2 text-xs text-white">
                                            {audioDevices.map((d) => <option key={d.deviceId} value={d.deviceId}>{d.label || 'Microfone'}</option>)}
                                        </select>
                                    </div>
                                    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-3 flex-1 flex flex-col justify-center">
                                        <label className="text-[10px] font-bold text-[var(--text-muted)] uppercase mb-1">Tela</label>
                                        <div className="text-xs text-blue-400 font-medium truncate">{screenLabel}</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="text-center text-[10px] text-[var(--text-muted)] uppercase tracking-widest my-4 opacity-50">Início da transcrição em tempo real</div>

                        {transcript.length === 0 && (
                            <div className="flex-1 flex items-center justify-center flex-col opacity-30">
                                <Mic2 size={48} className="mb-4 text-blue-500" />
                                <p className="text-sm">Aguardando áudio da conversa...</p>
                            </div>
                        )}

                        <div className="flex-1 flex flex-col justify-end gap-4 overflow-hidden pb-4">
                            {transcript.map((msg, idx) => {
                                const isYou = msg.speaker === 'Você';
                                // Efeito de fade-out na mensagem mais antiga (topo)
                                const isTop = idx === 0 && transcript.length === 4;
                                const opacityClass = isTop ? 'opacity-30 scale-95' : 'opacity-100 scale-100';

                                return (
                                    <div key={msg.id} className={`flex flex-col max-w-[85%] transition-all duration-700 ease-in-out ${opacityClass} ${isYou ? 'items-end self-end' : 'items-start self-start'}`}>
                                        <div className={`flex items-center gap-2 mb-1 ${isYou ? 'mr-1 flex-row-reverse' : 'ml-1'}`}>
                                            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">{msg.speaker}</span>
                                            <span className="text-[10px] font-mono text-[var(--text-muted)] opacity-50">{msg.time}</span>
                                        </div>
                                        <div className={`px-4 py-3 rounded-2xl text-sm shadow-sm leading-relaxed ${isYou
                                            ? 'bg-blue-600 text-white rounded-tr-sm'
                                            : 'bg-[var(--bg-card)] border border-[var(--border)] text-white rounded-tl-sm'
                                            }`}>
                                            {msg.text}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* RIGHT COLUMN: AI PANEL */}
                <section className="w-[45%] flex flex-col bg-[#0A0E17]">
                    {/* PINNED PHRASE BANNER */}
                    {pinnedPhrase && (
                        <div className="bg-gradient-to-r from-blue-600/20 to-blue-500/10 border-b border-blue-500/30 px-6 py-4 flex items-start gap-3 animate-in">
                            <Pin size={16} className="text-blue-400 shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <div className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">FRASE FIXADA</div>
                                <p className="text-white text-sm font-medium leading-relaxed">{pinnedPhrase}</p>
                            </div>
                            <button onClick={() => setPinnedPhrase(null)} className="text-blue-400/60 hover:text-white transition-colors shrink-0 mt-0.5">
                                <X size={16} />
                            </button>
                        </div>
                    )}

                    <div className="flex-1 p-8 flex flex-col relative overflow-hidden">
                        <div className="absolute inset-0 bg-blue-500/5"></div>
                        <div className="relative z-10 h-full flex flex-col">
                            <div className="flex justify-between items-start mb-10">
                                <div className="flex items-center gap-3 text-white font-bold font-sora text-lg">
                                    <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.4)]">
                                        <Compass size={22} className="text-white" />
                                    </div>
                                    COACH AI AO VIVO
                                </div>
                                <Badge variant="blue" className="bg-blue-600/20 text-blue-400 border-blue-500/30">ATIVO</Badge>
                            </div>

                            <div className="mb-10">
                                <div className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-4">ESTRATÉGIA SUGERIDA</div>
                                <h3 className="text-white text-sm font-bold mb-2 uppercase tracking-tight">{aiSuggestion.estrategia}</h3>
                                <p className="text-xl leading-relaxed text-blue-50 font-medium italic">
                                    "{aiSuggestion.sugestao}"
                                </p>
                            </div>

                            <div className="mt-auto">
                                <h4 className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-4">O que dizer agora: <span className="text-blue-400/60 normal-case font-normal">(clique para fixar)</span></h4>
                                <div className="space-y-3">
                                    {aiSuggestion.frasesSugeridas.map((frase, idx) => (
                                        <div
                                            key={idx}
                                            onClick={() => {
                                                setPinnedPhrase(frase);
                                                toast('📌 Frase fixada no topo!', 'success');
                                            }}
                                            className={`bg-[#111A2D] border p-5 rounded-xl flex gap-4 text-sm hover:border-blue-500/40 transition-all group cursor-pointer active:scale-[0.98] ${pinnedPhrase === frase ? 'border-blue-500/60 bg-blue-500/10' : 'border-blue-900/40'
                                                }`}
                                        >
                                            <Pin size={16} className={`shrink-0 transition-colors ${pinnedPhrase === frase ? 'text-blue-400' : 'text-blue-500/30 group-hover:text-blue-500'}`} />
                                            <span className="text-blue-50 font-medium">{frase}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RETRACTABLE QUICK ACTIONS PANEL */}
                    <div className="border-t border-[var(--border)] bg-[#080C14]">
                        <button
                            onClick={() => setIsActionsOpen(!isActionsOpen)}
                            className="w-full px-6 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] hover:text-white transition-colors"
                        >
                            <span>⚡ Ações Rápidas</span>
                            {isActionsOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                        </button>
                        {isActionsOpen && (
                            <div className="px-6 pb-4 grid grid-cols-2 gap-3 animate-in">
                                <Button variant="secondary" className="text-xs justify-center" onClick={() => toast('📋 Resumo copiado!', 'success')}>
                                    <ClipboardList size={14} /> Gerar Resumo
                                </Button>
                                <Button variant="secondary" className="text-xs justify-center" onClick={() => setScheduleModal('followup')}>
                                    <Calendar size={14} /> Agendar Follow-up
                                </Button>
                                <Button variant="secondary" className="text-xs justify-center" onClick={() => setScheduleModal('demo')}>
                                    <Monitor size={14} /> Agendar Demo
                                </Button>
                                <Button variant="secondary" className="text-xs justify-center" onClick={() => toast('📧 E-mail de recap enviado!', 'success')}>
                                    <Mail size={14} /> Enviar Recap
                                </Button>
                            </div>
                        )}
                    </div>
                </section>

                {/* SCHEDULE MODAL */}
                {scheduleModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                        <Card className="max-w-md w-full">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-bold text-white">
                                    {scheduleModal === 'followup' ? '📅 Agendar Follow-up' : '🖥️ Agendar Demo'}
                                </h3>
                                <button onClick={() => { setScheduleModal(null); setScheduleDate(''); }} className="text-gray-400 hover:text-white">
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-2)] mb-2">Data</label>
                                    <input
                                        type="date"
                                        value={scheduleDate}
                                        onChange={(e) => setScheduleDate(e.target.value)}
                                        className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-2)] mb-2">Horário</label>
                                    <input
                                        type="time"
                                        value={scheduleTime}
                                        onChange={(e) => setScheduleTime(e.target.value)}
                                        className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none"
                                    />
                                </div>
                                <div className="flex gap-3 pt-2">
                                    <Button
                                        className="flex-1"
                                        onClick={() => {
                                            if (!scheduleDate) { toast('⚠️ Selecione uma data', 'warning'); return; }
                                            const label = scheduleModal === 'followup' ? 'Follow-up' : 'Demo';
                                            toast(`✅ ${label} agendado para ${new Date(scheduleDate + 'T' + scheduleTime).toLocaleDateString('pt-BR')} às ${scheduleTime}!`, 'success');
                                            setScheduleModal(null);
                                            setScheduleDate('');
                                        }}
                                    >
                                        <Check size={16} /> Salvar na Agenda
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        className="flex-1"
                                        onClick={() => {
                                            if (!scheduleDate) { toast('⚠️ Selecione uma data', 'warning'); return; }
                                            const label = scheduleModal === 'followup' ? 'Follow-up CLOSR' : 'Demo CLOSR';
                                            const startDate = `${scheduleDate.replace(/-/g, '')}T${scheduleTime.replace(':', '')}00`;
                                            const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(label)}&dates=${startDate}/${startDate}&details=${encodeURIComponent('Agendado via CLOSR AI Coach')}`;
                                            window.open(url, '_blank');
                                            toast('🔗 Abrindo Google Calendar...', 'success');
                                            setScheduleModal(null);
                                            setScheduleDate('');
                                        }}
                                    >
                                        <Calendar size={16} /> Google Calendar
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    </div>
                )}
            </main>
        </div>
    );
}
