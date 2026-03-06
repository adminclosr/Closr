import React from 'react';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { CheckCircle2, TrendingUp, Phone, Clock, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MOCK = {
    score_over_time: [
        { week: 'Sem 1', score: 74, close: 38, calls: 1.2, duration: 26 },
        { week: 'Sem 2', score: 78, close: 42, calls: 1.5, duration: 24 },
        { week: 'Sem 3', score: 85, close: 51, calls: 1.8, duration: 21 },
        { week: 'Sem 4', score: 82, close: 47, calls: 1.7, duration: 22 },
    ],
    action_usage: [
        { action: 'Contornar Objeção', icon: '🛡️', count: 42 },
        { action: 'Sugerir Pergunta', icon: '❓', count: 28 },
        { action: 'Tentar Fechamento', icon: '🤝', count: 21 },
        { action: 'Resumir Dores', icon: '📋', count: 14 },
        { action: 'Avaliar Interesse', icon: '🌡️', count: 11 },
        { action: 'Sugerir Follow-up', icon: '📧', count: 8 },
    ],
    top_objections: [
        { label: 'Preço', icon: '💰', count: 18, variant: 'amber' },
        { label: 'Timing', icon: '⏰', count: 11, variant: 'amber' },
        { label: 'Aprovação interna', icon: '👥', count: 7, variant: 'purple' },
    ],
    funnel: [
        { stage: 'Prospecção', pct: 100 }, { stage: 'Qualificação', pct: 78 },
        { stage: 'Apresentação', pct: 61 }, { stage: 'Negociação', pct: 44 },
        { stage: 'Fechamento', pct: 47 },
    ],
    insights: [
        { icon: '💡', title: 'Você fecha melhor em calls curtas', desc: 'Calls abaixo de 20 min têm 62% de fechamento vs 31% em calls longas.' },
        { icon: '⚠️', title: 'Objeção de preço aumentou este mês', desc: '71% das suas calls tiveram objeção de preço — acima da média (48%).' },
        { icon: '✅', title: 'Seu rapport inicial é um ponto forte', desc: 'Clientes avaliam positivamente o início das suas calls em 89% dos casos.' },
    ],
    recommendations: [
        { title: 'Trabalhe o timing das objeções', desc: 'Tente explorar o budget do cliente antes de apresentar o preço.' },
        { title: 'Reduza o tempo de apresentação', desc: 'Suas calls mais curtas convertem mais. Seja mais direto na proposta de valor.' },
    ],
    recent_calls: [
        { id: '1', date: '23/02', empresa: 'Empresa ABC Ltda', duration: '22 min', score: 91, status: 'Fechado', objections: 2 },
        { id: '2', date: '22/02', empresa: 'Tech Solutions SA', duration: '35 min', score: 74, status: 'Follow-up', objections: 4 },
        { id: '3', date: '18/02', empresa: 'Distribuidora Norte', duration: '12 min', score: 58, status: 'Não avançou', objections: 1 },
        { id: '4', date: '17/02', empresa: 'LogTech Brasil', duration: '28 min', score: 85, status: 'Follow-up', objections: 3 },
        { id: '5', date: '15/02', empresa: 'DataFlow SA', duration: '19 min', score: 95, status: 'Fechado', objections: 0 },
    ],
};

const chartTabs = [
    { key: 'score', label: 'Score', dataKey: 'score', domain: [0, 100], fmt: v => v },
    { key: 'close', label: 'Taxa de Fechamento', dataKey: 'close', domain: [0, 100], fmt: v => `${v}%` },
    { key: 'calls', label: 'Calls/Dia', dataKey: 'calls', domain: [0, 4], fmt: v => v },
    { key: 'duration', label: 'Tempo de Call', dataKey: 'duration', domain: [0, 40], fmt: v => `${v}min` },
];

const maxAction = Math.max(...MOCK.action_usage.map(a => a.count));

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-[#1a2236] border border-[var(--border)] rounded-xl px-4 py-3 shadow-xl text-sm">
            <p className="font-bold text-white mb-1">{label}</p>
            <p className="text-blue-400">{payload[0]?.name}: {payload[0]?.value}</p>
        </div>
    );
};

export default function ReportsIndividual({ period }) {
    const navigate = useNavigate();
    const [chartTab, setChartTab] = React.useState('score');
    const activeTab = chartTabs.find(t => t.key === chartTab);

    const scoreColor = v => v >= 80 ? 'text-green-400' : v >= 60 ? 'text-amber-400' : 'text-red-400';
    const statusColor = s => s === 'Fechado' ? 'green' : s === 'Follow-up' ? 'amber' : 'red';

    return (
        <div className="space-y-8">
            {/* SECTION 1: METRIC CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Score Médio */}
                <Card className="flex flex-col">
                    <div className="flex justify-between items-start mb-3">
                        <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">Score Médio</span>
                        <div className="relative w-12 h-12">
                            <svg className="w-12 h-12 -rotate-90"><circle cx="24" cy="24" r="20" fill="transparent" stroke="var(--border)" strokeWidth="4" /><circle cx="24" cy="24" r="20" fill="transparent" stroke="#22c55e" strokeWidth="4" strokeDasharray={`${82 * 1.257} 125.7`} strokeLinecap="round" /></svg>
                            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-green-400">82</span>
                        </div>
                    </div>
                    <span className="text-3xl font-sora font-bold">82<span className="text-lg text-[var(--text-muted)]">/100</span></span>
                    <Badge variant="green" className="mt-2 w-fit text-[10px]">↑ +6 vs período anterior</Badge>
                    <div className="h-8 mt-3 flex items-end gap-1">{[68, 72, 74, 78, 85, 80, 82].map((v, i) => <div key={i} className="flex-1 bg-green-500/40 rounded-t" style={{ height: `${v}%` }} />)}</div>
                </Card>

                {/* Taxa de Fechamento */}
                <Card className="flex flex-col">
                    <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-3">Taxa de Fechamento</span>
                    <span className="text-3xl font-sora font-bold">47<span className="text-lg text-[var(--text-muted)]">%</span></span>
                    <div className="w-full h-2 bg-[var(--border)] rounded-full mt-3 overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{ width: '47%' }} /></div>
                    <Badge variant="green" className="mt-2 w-fit text-[10px]">↑ +4% vs período anterior</Badge>
                    <p className="text-[10px] text-[var(--text-muted)] mt-2">Média da equipe: 39%</p>
                </Card>

                {/* Calls Realizadas */}
                <Card className="flex flex-col">
                    <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-3">Calls Realizadas</span>
                    <span className="text-3xl font-sora font-bold">34</span>
                    <Badge variant="green" className="mt-2 w-fit text-[10px]">↑ +8 vs período anterior</Badge>
                    <p className="text-[10px] text-[var(--text-muted)] mt-1">Média: 1,7 calls/dia</p>
                    <div className="h-8 mt-3 flex items-end gap-1">{[6, 8, 9, 11].map((v, i) => <div key={i} className="flex-1 bg-blue-500/50 rounded-t" style={{ height: `${v * 9}%` }} />)}</div>
                </Card>

                {/* Tempo Médio */}
                <Card className="flex flex-col">
                    <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-3">Tempo Médio de Call</span>
                    <span className="text-3xl font-sora font-bold">22<span className="text-lg text-[var(--text-muted)]"> min</span></span>
                    <Badge variant="green" className="mt-2 w-fit text-[10px]">↓ -3min vs período anterior</Badge>
                    <p className="text-[10px] text-[var(--text-muted)] mt-1">Ideal: 15–25 min</p>
                    <div className="h-8 mt-3 flex items-end gap-1">{[28, 26, 24, 22].map((v, i) => <div key={i} className={`flex-1 rounded-t ${i === 3 ? 'bg-green-500/60' : 'bg-[var(--border)]'}`} style={{ height: `${v * 3}%` }} />)}</div>
                </Card>
            </div>

            {/* SECTION 2: EVOLUTION CHART */}
            <Card>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                        <h3 className="text-lg font-sora font-bold flex items-center gap-2">📈 Evolução do Score ao Longo do Tempo</h3>
                        <p className="text-xs text-[var(--text-muted)] mt-1">Score médio por semana no período selecionado</p>
                    </div>
                    <div className="flex bg-[var(--bg-base)] rounded-xl border border-[var(--border)] overflow-hidden">
                        {chartTabs.map(t => (
                            <button key={t.key} onClick={() => setChartTab(t.key)} className={`px-4 py-2 text-xs font-semibold transition-all ${chartTab === t.key ? 'bg-blue-500 text-white' : 'text-[var(--text-2)] hover:text-white'}`}>{t.label}</button>
                        ))}
                    </div>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={MOCK.score_over_time} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                        <defs><linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3B82F6" stopOpacity={0.3} /><stop offset="100%" stopColor="#3B82F6" stopOpacity={0} /></linearGradient></defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="week" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <YAxis domain={activeTab.domain} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={activeTab.fmt} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey={activeTab.dataKey} stroke="#3B82F6" strokeWidth={3} fill="url(#blueGrad)" name={activeTab.label} dot={{ r: 5, fill: '#3B82F6', strokeWidth: 2, stroke: '#0B0F1A' }} activeDot={{ r: 7 }} />
                    </AreaChart>
                </ResponsiveContainer>
            </Card>

            {/* SECTION 3: TWO COLUMNS */}
            <div className="grid grid-cols-1 lg:grid-cols-[55%_45%] gap-6">
                {/* LEFT: Behavior Analysis */}
                <div className="space-y-6">
                    <Card>
                        <h3 className="text-sm font-bold text-[var(--text-1)] uppercase tracking-widest mb-4 flex items-center gap-2">🎙️ Taxa de Fala</h3>
                        <div className="flex justify-between text-xs font-bold mb-2"><span className="text-blue-400">Você: 58%</span><span className="text-green-400">Cliente: 42%</span></div>
                        <div className="h-3 w-full flex rounded-full overflow-hidden border border-[var(--border)]"><div className="bg-blue-500 h-full" style={{ width: '58%' }} /><div className="bg-green-500 h-full" style={{ width: '42%' }} /></div>
                        <p className="text-xs text-amber-400 mt-3">⚠️ Você fala mais que o ideal. Tente dar mais espaço ao cliente.</p>
                    </Card>

                    <Card>
                        <h3 className="text-sm font-bold text-[var(--text-1)] uppercase tracking-widest mb-4 flex items-center gap-2">🤖 Uso do Assistente de IA</h3>
                        <div className="space-y-3">
                            {MOCK.action_usage.map((a, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <span className="text-sm w-6 text-center">{a.icon}</span>
                                    <span className="text-xs text-[var(--text-2)] w-36 truncate">{a.action}</span>
                                    <div className="flex-1 h-2.5 bg-[var(--border)] rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${(a.count / maxAction) * 100}%` }} /></div>
                                    <span className="text-xs font-mono text-[var(--text-muted)] w-12 text-right">{a.count}x</span>
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-[var(--text-2)] mt-4 border-t border-[var(--border)] pt-3">💡 Você usa mais sugestões de objeção — sinal de que enfrenta bastante resistência de preço nas calls.</p>
                    </Card>

                    <Card>
                        <h3 className="text-sm font-bold text-[var(--text-1)] uppercase tracking-widest mb-4 flex items-center gap-2">⏰ Horários de Maior Performance</h3>
                        <div className="flex gap-3">
                            {[{ label: 'Manhã (8h-12h)', score: 89, best: true }, { label: 'Tarde (12h-18h)', score: 74, best: false }, { label: 'Noite (18h+)', score: 78, best: false }].map((h, i) => (
                                <div key={i} className={`flex-1 rounded-xl p-3 text-center border ${h.best ? 'border-green-500/30 bg-green-500/5' : 'border-[var(--border)]'}`}>
                                    <p className="text-[10px] text-[var(--text-muted)] uppercase mb-2">{h.label}</p>
                                    <p className={`text-2xl font-sora font-bold ${h.best ? 'text-green-400' : 'text-[var(--text-1)]'}`}>{h.score}</p>
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-green-400 mt-3">✅ Seu melhor horário é de manhã — score médio 89 vs 74 à tarde.</p>
                    </Card>
                </div>

                {/* RIGHT: AI Patterns */}
                <div className="space-y-6">
                    <Card>
                        <h3 className="text-sm font-bold text-[var(--text-1)] uppercase tracking-widest mb-1 flex items-center gap-2">⚠️ Padrões Identificados pela IA</h3>
                        <p className="text-[10px] text-[var(--text-muted)] mb-4">Baseado nas suas últimas 34 calls</p>

                        <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-3">🔝 Objeções Mais Frequentes</h4>
                        <div className="flex flex-wrap gap-2 mb-5">
                            {MOCK.top_objections.map((o, i) => <Badge key={i} variant={o.variant} className="text-xs font-bold px-3 py-1.5">{o.icon} {o.label} — {o.count}x</Badge>)}
                        </div>

                        <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-3">📍 Onde você perde mais negócios</h4>
                        <div className="space-y-2 mb-5">
                            {MOCK.funnel.map((f, i) => {
                                const drop = i > 0 ? MOCK.funnel[i - 1].pct - f.pct : 0;
                                const biggestDrop = Math.max(...MOCK.funnel.slice(1).map((_, j) => MOCK.funnel[j].pct - MOCK.funnel[j + 1].pct));
                                const isWorst = drop === biggestDrop && drop > 0;
                                return (
                                    <div key={i} className="flex items-center gap-3">
                                        <span className="text-[11px] text-[var(--text-2)] w-24 truncate">{f.stage}</span>
                                        <div className="flex-1 h-2.5 bg-[var(--border)] rounded-full overflow-hidden"><div className={`h-full rounded-full ${isWorst ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: `${f.pct}%` }} /></div>
                                        <span className={`text-xs font-mono w-10 text-right ${isWorst ? 'text-red-400 font-bold' : 'text-[var(--text-muted)]'}`}>{f.pct}%</span>
                                    </div>
                                );
                            })}
                        </div>
                        <p className="text-xs text-red-400 mb-5">🔴 Maior perda: Apresentação → Negociação (-17pp)</p>

                        <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-3">🤖 Insights da IA</h4>
                        <div className="space-y-3 mb-5">
                            {MOCK.insights.map((ins, i) => (
                                <div key={i} className="bg-[var(--bg-base)] border border-[var(--border)] rounded-xl p-3">
                                    <p className="text-sm font-bold text-[var(--text-1)] mb-1">{ins.icon} {ins.title}</p>
                                    <p className="text-xs text-[var(--text-2)] leading-relaxed">{ins.desc}</p>
                                </div>
                            ))}
                        </div>

                        <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-3">💡 Recomendações</h4>
                        <div className="space-y-3">
                            {MOCK.recommendations.map((r, i) => (
                                <div key={i} className="border-l-4 border-blue-500 bg-[var(--bg-base)] rounded-r-xl p-3">
                                    <p className="text-sm font-bold text-[var(--text-1)] mb-1">{r.title}</p>
                                    <p className="text-xs text-[var(--text-2)]">{r.desc}</p>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>

            {/* SECTION 4: RECENT CALLS TABLE */}
            <Card>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-[var(--text-1)] uppercase tracking-widest">📋 Últimas Calls no Período</h3>
                    <button onClick={() => navigate('/calls')} className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1">Ver histórico completo <ChevronRight size={14} /></button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead><tr className="border-b border-[var(--border)]">
                            {['Data', 'Empresa', 'Duração', 'Score', 'Status', 'Objeções'].map(h => <th key={h} className="text-left text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest py-3 px-3">{h}</th>)}
                        </tr></thead>
                        <tbody>
                            {MOCK.recent_calls.map((c, i) => (
                                <tr key={c.id} onClick={() => navigate(`/calls/${c.id}`)} className={`border-b border-[var(--border)] cursor-pointer hover:bg-[var(--bg-panel)] transition-colors ${i % 2 === 0 ? 'bg-[var(--bg-base)]' : ''}`}>
                                    <td className="py-3 px-3 font-mono text-[var(--text-muted)]">{c.date}</td>
                                    <td className="py-3 px-3 font-semibold text-white">{c.empresa}</td>
                                    <td className="py-3 px-3 text-[var(--text-2)]">{c.duration}</td>
                                    <td className="py-3 px-3"><span className={`font-bold font-mono ${scoreColor(c.score)}`}>{c.score}</span></td>
                                    <td className="py-3 px-3"><Badge variant={statusColor(c.status)} className="text-[10px]">{c.status}</Badge></td>
                                    <td className="py-3 px-3 text-[var(--text-muted)]">{c.objections}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
