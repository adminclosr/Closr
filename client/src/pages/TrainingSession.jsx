import React, { useState, useRef, useEffect } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { ArrowLeft, Send, Bot, User, Clock, Target, Trophy, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AI_RESPONSES = [
    { text: 'Olha, eu entendi a apresentação, mas o preço está fora do que planejamos gastar agora.', objection: 'preço' },
    { text: 'Hmm, interessante. Mas temos um contrato com outro fornecedor até o final do ano.', objection: 'contrato' },
    { text: 'Vou precisar falar com meu diretor financeiro antes de qualquer decisão.', objection: 'decisor' },
    { text: 'E como vocês se comparam com o [concorrente X]? Ouvi dizer que eles fazem a mesma coisa por menos.', objection: 'concorrência' },
    { text: 'Não tenho certeza se minha equipe vai adotar mais uma ferramenta nova. Já temos muitas.', objection: 'adoção' },
    { text: 'OK, faz sentido. Mas qual a garantia que vou ter resultado no primeiro mês?', objection: 'resultado' },
    { text: 'Preciso pensar melhor. Me manda uma proposta por email que eu analiso com calma.', objection: 'adiamento' },
];

export default function TrainingSession() {
    const navigate = useNavigate();
    const [messages, setMessages] = useState([
        { role: 'system', text: '🏁 Simulação iniciada! Você está em uma call com um prospect cético. Tente contornar as objeções sem oferecer desconto.' },
        { role: 'ai', text: 'Boa tarde! Obrigado pela apresentação. O produto parece promissor, mas o preço está um pouco acima do nosso orçamento neste trimestre.', objection: 'preço' },
    ]);
    const [input, setInput] = useState('');
    const [timer, setTimer] = useState(0);
    const [aiResponseIndex, setAiResponseIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [objectionCount, setObjectionCount] = useState(1);
    const [isFinished, setIsFinished] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (isFinished) return;
        const interval = setInterval(() => setTimer(t => t + 1), 1000);
        return () => clearInterval(interval);
    }, [isFinished]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const formatTime = (s) => {
        const m = Math.floor(s / 60).toString().padStart(2, '0');
        const sec = (s % 60).toString().padStart(2, '0');
        return `${m}:${sec}`;
    };

    const handleSend = () => {
        if (!input.trim() || isFinished) return;
        const userMsg = { role: 'user', text: input.trim() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');

        // Calculate a simple score based on response length and keywords
        let points = 10;
        const lower = input.toLowerCase();
        if (lower.includes('roi') || lower.includes('retorno')) points += 15;
        if (lower.includes('economia') || lower.includes('economizar')) points += 10;
        if (lower.includes('resultado') || lower.includes('impacto')) points += 10;
        if (lower.includes('entendo') || lower.includes('compreendo')) points += 5;
        if (lower.includes('desconto') || lower.includes('barato')) points -= 20;
        if (input.length > 50) points += 5;
        setScore(prev => Math.min(100, Math.max(0, prev + points)));

        // AI responds after a delay
        setTimeout(() => {
            if (aiResponseIndex >= AI_RESPONSES.length - 1) {
                setMessages(prev => [...prev, {
                    role: 'ai',
                    text: 'Sabe o que, você me convenceu. Vamos agendar a implementação para a semana que vem. Parabéns! 🎉'
                }, {
                    role: 'system',
                    text: '🏆 Simulação concluída! Você contornou todas as objeções com sucesso.'
                }]);
                setIsFinished(true);
            } else {
                const nextIdx = aiResponseIndex + 1;
                setAiResponseIndex(nextIdx);
                setObjectionCount(prev => prev + 1);
                setMessages(prev => [...prev, AI_RESPONSES[nextIdx]]);
            }
        }, 1200);
    };

    const handleRestart = () => {
        setMessages([
            { role: 'system', text: '🏁 Simulação reiniciada! Tente uma abordagem diferente desta vez.' },
            { role: 'ai', text: 'Boa tarde! Obrigado pela apresentação. O produto parece promissor, mas o preço está um pouco acima do nosso orçamento neste trimestre.', objection: 'preço' },
        ]);
        setInput('');
        setTimer(0);
        setAiResponseIndex(0);
        setScore(0);
        setObjectionCount(1);
        setIsFinished(false);
    };

    return (
        <div className="p-8 max-w-5xl mx-auto w-full fade-in pb-8">
            {/* HEADER */}
            <header className="mb-6">
                <button onClick={() => navigate('/training')} className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 font-medium mb-4 transition-colors">
                    <ArrowLeft size={16} /> Voltar ao Treinamento
                </button>
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-sora font-bold text-[var(--text-1)] mb-2">Batalha de Objeções</h1>
                        <p className="text-[var(--text-2)]">Contorne as objeções do prospect sem oferecer desconto.</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-full px-4 py-2">
                            <Clock size={16} className="text-[var(--text-muted)]" />
                            <span className="font-mono font-bold text-white">{formatTime(timer)}</span>
                        </div>
                        <Button variant="secondary" className="gap-2" onClick={handleRestart}>
                            <RotateCcw size={16} /> Reiniciar
                        </Button>
                    </div>
                </div>
            </header>

            {/* METRICS */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <Card className="flex items-center gap-3 p-4">
                    <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                        <Target size={20} className="text-blue-400" />
                    </div>
                    <div>
                        <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-bold">Objeções</div>
                        <div className="text-xl font-sora font-bold">{objectionCount}</div>
                    </div>
                </Card>
                <Card className="flex items-center gap-3 p-4">
                    <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                        <Trophy size={20} className="text-green-400" />
                    </div>
                    <div>
                        <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-bold">Score</div>
                        <div className="text-xl font-sora font-bold">{score}<span className="text-sm text-[var(--text-2)] font-normal">/100</span></div>
                    </div>
                </Card>
                <Card className="flex items-center gap-3 p-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isFinished ? 'bg-green-500/20' : 'bg-amber-500/20'}`}>
                        <span className="text-lg">{isFinished ? '🏆' : '⚡'}</span>
                    </div>
                    <div>
                        <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-bold">Status</div>
                        <div className="text-sm font-bold">{isFinished ? 'Concluído' : 'Em andamento'}</div>
                    </div>
                </Card>
            </div>

            {/* CHAT */}
            <Card className="flex flex-col h-[500px]">
                <div className="flex-1 overflow-y-auto p-6 space-y-4" ref={scrollRef}>
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : msg.role === 'system' ? 'justify-center' : 'justify-start'}`}>
                            {msg.role === 'system' ? (
                                <div className="bg-[var(--bg-panel)] border border-[var(--border)] text-[var(--text-2)] text-sm px-4 py-2 rounded-full font-medium text-center max-w-lg">
                                    {msg.text}
                                </div>
                            ) : msg.role === 'ai' ? (
                                <div className="flex items-start gap-3 max-w-[75%]">
                                    <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center shrink-0 mt-1">
                                        <Bot size={16} className="text-red-400" />
                                    </div>
                                    <div>
                                        <div className="bg-[var(--bg-card)] border border-[var(--border)] text-white px-4 py-3 rounded-2xl rounded-tl-sm text-sm leading-relaxed">
                                            {msg.text}
                                        </div>
                                        {msg.objection && (
                                            <Badge variant="amber" className="mt-2 text-[10px]">OBJEÇÃO: {msg.objection.toUpperCase()}</Badge>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-start gap-3 max-w-[75%] flex-row-reverse">
                                    <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0 mt-1">
                                        <User size={16} className="text-blue-400" />
                                    </div>
                                    <div className="bg-blue-600/20 border border-blue-500/30 text-white px-4 py-3 rounded-2xl rounded-tr-sm text-sm leading-relaxed">
                                        {msg.text}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* INPUT */}
                <div className="border-t border-[var(--border)] p-4 flex gap-3">
                    <input
                        type="text"
                        placeholder={isFinished ? 'Simulação concluída!' : 'Digite sua resposta ao prospect...'}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        disabled={isFinished}
                        className="flex-1 bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all disabled:opacity-50"
                    />
                    <Button onClick={handleSend} disabled={isFinished || !input.trim()} className="gap-2 px-6">
                        <Send size={16} /> Enviar
                    </Button>
                </div>
            </Card>
        </div>
    );
}
