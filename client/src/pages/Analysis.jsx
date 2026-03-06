import React, { useState } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { Share2, Download, Search, Filter, MessageSquare, Play, Pause, SkipBack, SkipForward, Volume2, CheckCircle2, ChevronRight, CheckSquare, Square, Check, Smile, Meh, Frown, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/common/Toast';

export default function Analysis() {
    const navigate = useNavigate();
    const toast = useToast();
    const [checkedSteps, setCheckedSteps] = useState({
        'proposta': false,
        'onboarding': false,
        'crm': true,
    });
    const [showSearch, setShowSearch] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTagFilter, setActiveTagFilter] = useState(null);
    const [showFilterMenu, setShowFilterMenu] = useState(false);

    const toggleStep = (key) => {
        setCheckedSteps(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const transcript = [
        { speaker: 'VENDEDOR', time: '04:12', text: 'Então, nós mostramos como reduzir o tempo de fechamento pela metade.', tags: [{ label: 'Proposta de Valor', type: 'blue' }] },
        { speaker: 'CLIENTE', time: '04:18', text: 'Eu entendo isso... mas agora o nosso orçamento tá meio apertado para ferramentas novas.', tags: [{ label: 'Momento de Objeção', type: 'amber' }] },
        { speaker: 'VENDEDOR', time: '04:25', text: 'Totalmente compreensível. Mas se dividirmos o valor da ferramenta pelas horas economizadas da sua equipe, vocês acabam lucrando já no primeiro mês.', tags: [{ label: 'Negociação', type: 'purple' }] },
        { speaker: 'CLIENTE', time: '04:40', text: 'Ah, dessa forma faz sentido. É, eu acho que podemos aprovar isso.' },
        { speaker: 'VENDEDOR', time: '04:45', text: 'Ótimo. Vou mandar a proposta técnica PDF para você revisar com o time.', tags: [{ label: 'Fechamento', type: 'green' }] }
    ];

    const filteredTranscript = transcript.filter(item => {
        const matchesSearch = !searchTerm || item.text.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesTag = !activeTagFilter || (item.tags && item.tags.some(t => t.label === activeTagFilter));
        return matchesSearch && matchesTag;
    });

    const sentiment = "positivo";
    const sentimentConfig = {
        positivo: { icon: Smile, color: "text-green-500", text: "Positivo", barColor: "bg-green-500", barWidth: "80%" },
        neutro: { icon: Meh, color: "text-amber-500", text: "Neutro", barColor: "bg-amber-500", barWidth: "50%" },
        negativo: { icon: Frown, color: "text-red-500", text: "Negativo", barColor: "bg-red-500", barWidth: "20%" },
    };
    const currentSentiment = sentimentConfig[sentiment];
    const SentimentIcon = currentSentiment.icon;

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        toast('🔗 Link copiado para a área de transferência!', 'success');
    };

    const handleDownload = () => {
        window.print();
    };

    const allTags = ['Proposta de Valor', 'Momento de Objeção', 'Negociação', 'Fechamento'];

    return (
        <div className="flex flex-col min-h-screen bg-[var(--bg-base)]">
            {/* HEADER & METADATA */}
            <header className="p-8 border-b border-[var(--border)] shrink-0">
                <button onClick={() => navigate('/calls')} className="flex items-center gap-2 text-sm text-blue-400 font-medium mb-4 cursor-pointer hover:text-blue-300 transition-colors">
                    Últimas Calls <ChevronRight size={14} /> Empresa ABC Ltda
                </button>

                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-4 mb-3">
                            <h1 className="text-3xl font-sora font-bold">Análise da Call: Empresa ABC Ltda</h1>
                            <Badge variant="green" className="text-sm px-3 py-1 font-bold">Fechada</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-[var(--text-2)] font-mono tracking-wide">
                            <span>📅 Hoje, 14h30</span>
                            <span className="w-1 h-1 bg-[var(--text-muted)] rounded-full"></span>
                            <span>⏱️ 22 minutos</span>
                            <span className="w-1 h-1 bg-[var(--text-muted)] rounded-full"></span>
                            <span className="font-sans">👤 Ricardo Silva (Vendedor)</span>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="secondary" className="gap-2" onClick={handleShare}><Share2 size={18} /> Compartilhar</Button>
                        <Button className="gap-2" onClick={handleDownload}><Download size={18} /> Baixar PDF</Button>
                    </div>
                </div>
            </header>

            {/* METRICS ROW */}
            <div className="grid grid-cols-4 gap-6 px-8 py-6 shrink-0 bg-[#080C14] border-b border-[var(--border)]">
                <Card className="flex flex-col border-none bg-transparent p-0 shadow-none hover:transform-none">
                    <div className="flex justify-between items-start mb-2">
                        <div className="text-sm font-bold text-[var(--text-2)] uppercase tracking-widest">Score Geral</div>
                        <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center"><CheckCircle2 size={20} /></div>
                    </div>
                    <div className="flex items-end gap-2 mb-2">
                        <span className="text-4xl font-sora font-bold text-white leading-none">91</span>
                        <span className="text-xl font-medium text-[var(--text-muted)] leading-none mb-1">/100</span>
                    </div>
                    <div className="text-xs font-bold text-green-400">↗ Excelente desempenho</div>
                </Card>

                <Card className="flex flex-col border-none bg-transparent p-0 shadow-none hover:transform-none">
                    <div className="flex justify-between items-start mb-2">
                        <div className="text-sm font-bold text-[var(--text-2)] uppercase tracking-widest">Sentimento do Cliente</div>
                        <div className="text-2xl"><SentimentIcon className={currentSentiment.color} size={28} strokeWidth={2.5} /></div>
                    </div>
                    <div className="text-2xl font-sora font-bold text-white mb-3">{currentSentiment.text}</div>
                    <div className="w-full h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                        <div className={`h-full ${currentSentiment.barColor}`} style={{ width: currentSentiment.barWidth }}></div>
                    </div>
                </Card>

                <Card className="flex flex-col border-none bg-transparent p-0 shadow-none hover:transform-none">
                    <div className="flex justify-between items-start mb-2">
                        <div className="text-sm font-bold text-[var(--text-2)] uppercase tracking-widest">Taxa de Fala</div>
                        <div className="text-[10px] text-[var(--text-muted)] font-mono">Ideal: 40/60</div>
                    </div>
                    <div className="flex justify-between text-base font-bold font-sora mb-3">
                        <span className="text-blue-400">45% Vendedor</span>
                        <span className="text-green-400">55% Cliente</span>
                    </div>
                    <div className="w-full h-1.5 bg-[var(--border)] rounded-full overflow-hidden flex">
                        <div className="h-full bg-blue-500 w-[45%]"></div>
                        <div className="h-full bg-green-500 w-[55%]"></div>
                    </div>
                </Card>

                <Card className="flex flex-col border-none bg-transparent p-0 shadow-none hover:transform-none">
                    <div className="flex justify-between items-start mb-2">
                        <div className="text-sm font-bold text-[var(--text-2)] uppercase tracking-widest">Conversão Estimada</div>
                        <Badge variant="green" className="font-bold">↑ Alta</Badge>
                    </div>
                    <div className="text-4xl font-sora font-bold text-white mb-3 leading-none">85%</div>
                    <div className="w-full h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 w-[85%]"></div>
                    </div>
                </Card>
            </div>

            {/* MAIN TWO-COLUMN LAYOUT */}
            <div className="flex flex-1 pb-8">
                {/* LEFT: TRANSCRIPT */}
                <div className="w-[60%] border-r border-[var(--border)] flex flex-col bg-[var(--bg-base)] max-h-[800px]">
                    <div className="flex justify-between items-center px-8 py-4 border-b border-[var(--border)]">
                        <h3 className="flex items-center gap-2 text-[var(--text-1)] font-bold uppercase tracking-wider text-sm"><MessageSquare size={16} className="text-blue-500" /> Transcrição Inteligente</h3>
                        <div className="flex gap-2 items-center">
                            {showSearch && (
                                <div className="flex items-center gap-2 fade-in">
                                    <input type="text" placeholder="Buscar na transcrição..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} autoFocus
                                        className="bg-[var(--bg-base)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-sm text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-blue-500 w-48" />
                                    <button onClick={() => { setShowSearch(false); setSearchTerm(''); }} className="p-1 text-[var(--text-muted)] hover:text-white"><X size={14} /></button>
                                </div>
                            )}
                            <button className={`p-2 rounded-lg transition-colors ${showSearch ? 'text-blue-400 bg-blue-500/10' : 'text-[var(--text-2)] hover:text-white hover:bg-[var(--bg-panel)]'}`} onClick={() => setShowSearch(!showSearch)}><Search size={18} /></button>
                            <div className="relative">
                                <button className={`p-2 rounded-lg transition-colors ${activeTagFilter ? 'text-blue-400 bg-blue-500/10' : 'text-[var(--text-2)] hover:text-white hover:bg-[var(--bg-panel)]'}`} onClick={() => setShowFilterMenu(!showFilterMenu)}><Filter size={18} /></button>
                                {showFilterMenu && (
                                    <div className="absolute right-0 top-10 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-2xl z-50 overflow-hidden min-w-[200px] fade-in">
                                        <button className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${!activeTagFilter ? 'text-blue-400 bg-blue-500/10' : 'text-[var(--text-1)] hover:bg-[var(--bg-panel)]'}`}
                                            onClick={() => { setActiveTagFilter(null); setShowFilterMenu(false); }}>Todos os momentos</button>
                                        {allTags.map(tag => (
                                            <button key={tag} className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${activeTagFilter === tag ? 'text-blue-400 bg-blue-500/10' : 'text-[var(--text-1)] hover:bg-[var(--bg-panel)]'}`}
                                                onClick={() => { setActiveTagFilter(tag); setShowFilterMenu(false); }}>{tag}</button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
                        {activeTagFilter && (
                            <div className="flex items-center gap-2 text-sm">
                                <span className="text-[var(--text-muted)]">Filtrando por:</span>
                                <Badge variant="blue" className="gap-1">{activeTagFilter} <button onClick={() => setActiveTagFilter(null)}><X size={12} /></button></Badge>
                            </div>
                        )}
                        {filteredTranscript.length === 0 ? (
                            <div className="py-16 text-center text-[var(--text-muted)]">
                                <p className="text-sm">Nenhum resultado encontrado.</p>
                            </div>
                        ) : (
                            filteredTranscript.map((item, idx) => (
                                <div key={idx} className={`relative pt-1 pb-4 pl-4 ${item.speaker === 'CLIENTE' ? 'border-l-2 border-green-500/50' : 'border-l-2 border-transparent'}`}>
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className={`text-xs font-bold uppercase tracking-wider ${item.speaker === 'VENDEDOR' ? 'text-blue-400' : 'text-green-400'}`}>{item.speaker}</span>
                                        <span className="text-xs font-mono text-[var(--text-muted)] font-bold">{item.time}</span>
                                    </div>
                                    <p className={`text-[15px] leading-relaxed mb-3 ${item.speaker === 'CLIENTE' ? 'text-white' : 'text-[var(--text-1)]'}`}>
                                        {searchTerm && item.text.toLowerCase().includes(searchTerm.toLowerCase()) ? (
                                            <span dangerouslySetInnerHTML={{
                                                __html: item.text.replace(new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), '<mark class="bg-blue-500/30 text-blue-200 rounded px-0.5">$1</mark>')
                                            }} />
                                        ) : (
                                            item.speaker === 'VENDEDOR' && item.text.includes('horas economizadas') ?
                                                <span dangerouslySetInnerHTML={{ __html: item.text.replace('horas economizadas', '<span class="bg-blue-500/20 text-blue-300 font-medium px-1 rounded">horas economizadas</span>') }} /> :
                                                item.text
                                        )}
                                    </p>
                                    {item.tags && item.tags.map((tag, i) => (
                                        <Badge key={i} variant={tag.type} className="text-[10px] font-bold px-3 py-1 mr-2 tracking-wide uppercase">{tag.label}</Badge>
                                    ))}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* RIGHT: ANALYSIS PANELS */}
                <div className="w-[40%] overflow-y-auto p-6 space-y-6 bg-[#0B0F1A]">
                    <Card className="border border-green-500/20 bg-gradient-to-br from-green-500/5 to-transparent">
                        <h4 className="text-xs font-bold text-green-400 uppercase tracking-widest mb-4 flex items-center gap-2">👍 PONTOS FORTES</h4>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3"><CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" /><span className="text-sm text-[var(--text-1)] leading-relaxed">Bom rapport inicial, conectando com o cenário do cliente.</span></li>
                            <li className="flex items-start gap-3"><CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" /><span className="text-sm text-[var(--text-1)] leading-relaxed">Clareza na apresentação da proposta de valor.</span></li>
                            <li className="flex items-start gap-3"><CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" /><span className="text-sm text-[var(--text-1)] leading-relaxed">Contorno eficaz da objeção de preço, utilizando o cálculo de horas economizadas.</span></li>
                        </ul>
                    </Card>

                    <Card className="border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
                        <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-4 flex items-center gap-2">💡 OPORTUNIDADES DE MELHORIA</h4>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3"><span className="text-amber-500 shrink-0 mt-0.5 font-bold">⚠️</span><span className="text-sm text-[var(--text-1)] leading-relaxed">Poderia ter explorado mais o budget disponível antes de oferecer o desconto em horas no final.</span></li>
                            <li className="flex items-start gap-3"><span className="text-amber-500 shrink-0 mt-0.5 font-bold">⚠️</span><span className="text-sm text-[var(--text-1)] leading-relaxed">Ritmo de fala acelerou significativamente durante a negociação (chegou a 180ppm).</span></li>
                        </ul>
                    </Card>

                    <Card className="border-blue-500/20">
                        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-4 flex items-center gap-2">✅ PRÓXIMOS PASSOS SUGERIDOS</h4>
                        <ul className="space-y-3">
                            {[
                                { key: 'proposta', label: 'Enviar proposta técnica revisada (PDF)' },
                                { key: 'onboarding', label: 'Agendar reunião de onboarding com CS' },
                                { key: 'crm', label: 'Registrar call no CRM' },
                            ].map((step) => {
                                const isChecked = checkedSteps[step.key];
                                return (
                                    <li key={step.key} className={`flex items-center gap-3 cursor-pointer group select-none transition-opacity duration-200 ${isChecked ? 'opacity-50' : 'opacity-100'}`} onClick={() => toggleStep(step.key)}>
                                        {isChecked ? (
                                            <div className="w-5 h-5 rounded bg-blue-500 flex items-center justify-center shrink-0"><Check size={14} className="text-white" strokeWidth={3} /></div>
                                        ) : (
                                            <div className="w-5 h-5 rounded border-2 border-[var(--text-muted)] group-hover:border-blue-500 shrink-0 transition-colors" />
                                        )}
                                        <span className={`text-sm transition-colors ${isChecked ? 'text-blue-200 line-through' : 'text-[var(--text-1)] group-hover:text-white'}`}>{step.label}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    </Card>
                </div>
            </div>
        </div>
    );
}
