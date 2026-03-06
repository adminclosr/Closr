import React, { useState } from 'react';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Search, ChevronDown, ChevronUp, Eye, MessageSquare, X, Star, AlertTriangle, Target, Edit3, Check } from 'lucide-react';

const MEMBERS = [
    { user_id: '1', name: 'Ricardo Silva', email: 'ricardo@empresa.com', init: 'RS', calls: 34, avg_score: 89, close_rate: 54, avg_duration: 19, talk_ratio: { you: 52, client: 48 }, objections: 12, color: '#3B82F6' },
    { user_id: '2', name: 'Mariana Oliveira', email: 'mariana@empresa.com', init: 'MO', calls: 41, avg_score: 82, close_rate: 48, avg_duration: 24, talk_ratio: { you: 55, client: 45 }, objections: 18, color: '#8B5CF6' },
    { user_id: '3', name: 'Lucas Mendes', email: 'lucas@empresa.com', init: 'LM', calls: 38, avg_score: 78, close_rate: 42, avg_duration: 21, talk_ratio: { you: 60, client: 40 }, objections: 15, color: '#F59E0B' },
    { user_id: '4', name: 'Carla Santos', email: 'carla@empresa.com', init: 'CS', calls: 29, avg_score: 71, close_rate: 35, avg_duration: 28, talk_ratio: { you: 63, client: 37 }, objections: 22, color: '#EC4899' },
    { user_id: '5', name: 'Ana Costa', email: 'ana@empresa.com', init: 'AC', calls: 45, avg_score: 51, close_rate: 22, avg_duration: 31, talk_ratio: { you: 68, client: 32 }, objections: 28, color: '#EF4444' },
];

const TEAM_CHART = [
    { week: 'Sem 1', avg: 62, Ricardo: 74, Mariana: 70, Lucas: 65, Carla: 58, Ana: 42 },
    { week: 'Sem 2', avg: 66, Ricardo: 78, Mariana: 75, Lucas: 68, Carla: 62, Ana: 45 },
    { week: 'Sem 3', avg: 70, Ricardo: 85, Mariana: 78, Lucas: 72, Carla: 65, Ana: 48 },
    { week: 'Sem 4', avg: 76, Ricardo: 89, Mariana: 82, Lucas: 78, Carla: 71, Ana: 51 },
];

const TEAM_OBJECTIONS = [
    { label: 'Preço', icon: '💰', count: 87 }, { label: 'Timing', icon: '⏰', count: 62 },
    { label: 'Aprovação', icon: '👥', count: 41 }, { label: 'Já tem solução', icon: '🔧', count: 28 },
    { label: 'Vou pensar', icon: '🤔', count: 19 },
];

const TEAM_FUNNEL = [
    { stage: 'Prospecção', pct: 100, count: 187 }, { stage: 'Qualificação', pct: 72, count: 135 },
    { stage: 'Apresentação', pct: 55, count: 103 }, { stage: 'Negociação', pct: 38, count: 71 },
    { stage: 'Fechamento', pct: 41, count: 77 },
];

const TEAM_INSIGHTS = [
    { icon: '💡', title: 'Ricardo precisa de suporte em fechamento', desc: 'Taxa de fechamento de 28% — a mais baixa da equipe.' },
    { icon: '⚠️', title: 'Calls muito longas na equipe', desc: 'Média de 31 min — acima do ideal. Calls longas têm 40% menos conversão.' },
    { icon: '✅', title: 'Ana melhorou 18 pontos este mês', desc: 'Maior evolução da equipe. O coaching da semana passada está surtindo efeito.' },
];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-[#1a2236] border border-[var(--border)] rounded-xl px-4 py-3 shadow-xl text-xs">
            <p className="font-bold text-white mb-2">{label}</p>
            {payload.map((p, i) => <p key={i} style={{ color: p.color }} className="mb-0.5">{p.name}: {p.value}</p>)}
        </div>
    );
};

const GOAL_TARGET = 80;
const getStatus = (score) => score >= GOAL_TARGET ? { label: 'Acima da meta', variant: 'green', icon: '✅' } : score >= GOAL_TARGET * 0.9 ? { label: 'Na meta', variant: 'amber', icon: '⚠️' } : { label: 'Abaixo da meta', variant: 'red', icon: '🔴' };

export default function ReportsAdmin({ period }) {
    const [sortBy, setSortBy] = useState('score_desc');
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedRow, setExpandedRow] = useState(null);
    const [feedbackModal, setFeedbackModal] = useState(null);
    const [feedbackType, setFeedbackType] = useState('reconhecimento');
    const [feedbackMsg, setFeedbackMsg] = useState('');
    const [includeAI, setIncludeAI] = useState(true);
    const [goals, setGoals] = useState([
        { metric: 'avg_score', label: 'Score Médio', current: 76, target: 80, unit: '/100', inverse: false },
        { metric: 'close_rate', label: 'Taxa de Fechamento', current: 41, target: 50, unit: '%', inverse: false },
        { metric: 'calls_per_day', label: 'Calls por Dia', current: 1.8, target: 2.5, unit: '', inverse: false },
        { metric: 'avg_duration', label: 'Tempo Médio', current: 26, target: 20, unit: ' min', inverse: true },
    ]);
    const [editingGoal, setEditingGoal] = useState(null);
    const [editValue, setEditValue] = useState('');

    const maxObj = Math.max(...TEAM_OBJECTIONS.map(o => o.count));

    const sorted = [...MEMBERS].filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase())).sort((a, b) => {
        if (sortBy === 'score_desc') return b.avg_score - a.avg_score;
        if (sortBy === 'score_asc') return a.avg_score - b.avg_score;
        if (sortBy === 'calls') return b.calls - a.calls;
        if (sortBy === 'close') return b.close_rate - a.close_rate;
        return a.name.localeCompare(b.name);
    });

    const ranking = [...MEMBERS].sort((a, b) => b.avg_score - a.avg_score);
    const medals = ['🥇', '🥈', '🥉'];
    const belowGoal = MEMBERS.filter(m => m.avg_score < GOAL_TARGET * 0.9);

    const saveGoal = (idx) => {
        const val = parseFloat(editValue);
        if (!isNaN(val)) { setGoals(prev => prev.map((g, i) => i === idx ? { ...g, target: val } : g)); }
        setEditingGoal(null);
    };

    return (
        <div className="space-y-8">
            {/* SECTION 1: TEAM METRIC CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <Card className="flex flex-col">
                    <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2">Score Médio</span>
                    <span className="text-3xl font-sora font-bold">76<span className="text-lg text-[var(--text-muted)]">/100</span></span>
                    <Badge variant="green" className="mt-2 w-fit text-[10px]">↑ +4 vs anterior</Badge>
                </Card>
                <Card className="flex flex-col">
                    <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2">Taxa de Fechamento</span>
                    <span className="text-3xl font-sora font-bold">41<span className="text-lg text-[var(--text-muted)]">%</span></span>
                    <div className="h-1.5 bg-[var(--border)] rounded-full mt-2 overflow-hidden"><div className="h-full bg-blue-500" style={{ width: '41%' }} /></div>
                    <Badge variant="green" className="mt-2 w-fit text-[10px]">↑ +2% vs anterior</Badge>
                </Card>
                <Card className="flex flex-col">
                    <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2">Total de Calls</span>
                    <span className="text-3xl font-sora font-bold">187</span>
                    <p className="text-[10px] text-[var(--text-muted)] mt-1">Pela equipe inteira</p>
                </Card>
                <Card className="flex flex-col border-green-500/20">
                    <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2">Melhor Vendedor</span>
                    <div className="flex items-center gap-2 mb-1"><div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">RS</div><span className="font-bold text-sm">Ricardo Silva</span></div>
                    <Badge variant="green" className="w-fit text-[10px]">⭐ 89/100</Badge>
                </Card>
                <Card className="flex flex-col border-red-500/20">
                    <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2">Atenção Necessária</span>
                    <div className="flex items-center gap-2 mb-1"><div className="w-8 h-8 rounded-full bg-red-600/50 flex items-center justify-center text-xs font-bold text-white">AC</div><span className="font-bold text-sm">Ana Costa</span></div>
                    <Badge variant="red" className="w-fit text-[10px]">⭐ 51/100</Badge>
                </Card>
            </div>

            {/* SECTION 2: TEAM TABLE */}
            <Card>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5">
                    <h3 className="text-sm font-bold text-[var(--text-1)] uppercase tracking-widest flex items-center gap-2">👥 Desempenho Individual da Equipe</h3>
                    <div className="flex gap-3 items-center">
                        <div className="flex items-center gap-2 text-xs text-[var(--text-2)]">
                            <span>Ordenar:</span>
                            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="bg-[var(--bg-base)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500">
                                <option value="score_desc">Score (maior)</option><option value="score_asc">Score (menor)</option>
                                <option value="calls">Mais calls</option><option value="close">Maior fechamento</option>
                                <option value="name">Nome A-Z</option>
                            </select>
                        </div>
                        <div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" /><input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Buscar vendedor..." className="bg-[var(--bg-base)] border border-[var(--border)] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white w-44 focus:outline-none focus:border-blue-500" /></div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead><tr className="border-b border-[var(--border)]">
                            {['Vendedor', 'Calls', 'Score', 'Fechamento', 'Tempo', 'Taxa Fala', 'Objeções', 'Status', 'Ações'].map(h => <th key={h} className="text-left text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest py-3 px-2">{h}</th>)}
                        </tr></thead>
                        <tbody>
                            {sorted.map(m => {
                                const st = getStatus(m.avg_score);
                                return (
                                    <React.Fragment key={m.user_id}>
                                        <tr className="border-b border-[var(--border)] hover:bg-[var(--bg-panel)] transition-colors cursor-pointer" onClick={() => setExpandedRow(expandedRow === m.user_id ? null : m.user_id)}>
                                            <td className="py-3 px-2"><div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: m.color }}>{m.init}</div><div><p className="font-bold text-white text-xs">{m.name}</p><p className="text-[10px] text-[var(--text-muted)]">{m.email}</p></div></div></td>
                                            <td className="py-3 px-2 font-mono text-xs">{m.calls}</td>
                                            <td className="py-3 px-2"><span className={`font-bold font-mono text-xs ${m.avg_score >= 80 ? 'text-green-400' : m.avg_score >= 60 ? 'text-amber-400' : 'text-red-400'}`}>{m.avg_score}</span></td>
                                            <td className="py-3 px-2"><span className="text-xs">{m.close_rate}%</span><div className="h-1 w-16 bg-[var(--border)] rounded-full mt-1 overflow-hidden"><div className="h-full bg-blue-500" style={{ width: `${m.close_rate}%` }} /></div></td>
                                            <td className="py-3 px-2 text-xs text-[var(--text-2)]">{m.avg_duration} min</td>
                                            <td className="py-3 px-2"><div className="h-1.5 w-16 flex rounded-full overflow-hidden"><div className="bg-blue-500 h-full" style={{ width: `${m.talk_ratio.you}%` }} /><div className="bg-green-500 h-full" style={{ width: `${m.talk_ratio.client}%` }} /></div><p className="text-[9px] text-[var(--text-muted)] mt-0.5">{m.talk_ratio.you}/{m.talk_ratio.client}</p></td>
                                            <td className="py-3 px-2">{m.objections > 10 ? <Badge variant="amber" className="text-[10px]">{m.objections}</Badge> : <span className="text-xs">{m.objections}</span>}</td>
                                            <td className="py-3 px-2"><Badge variant={st.variant} className="text-[10px]">{st.icon} {st.label}</Badge></td>
                                            <td className="py-3 px-2"><div className="flex gap-1"><button className="p-1.5 text-[var(--text-muted)] hover:text-blue-400 rounded-lg hover:bg-blue-500/10" title="Ver relatório"><Eye size={14} /></button><button onClick={e => { e.stopPropagation(); setFeedbackModal(m); }} className="p-1.5 text-[var(--text-muted)] hover:text-purple-400 rounded-lg hover:bg-purple-500/10" title="Enviar feedback"><MessageSquare size={14} /></button></div></td>
                                        </tr>
                                        {expandedRow === m.user_id && (
                                            <tr><td colSpan={9} className="bg-[var(--bg-base)] p-4 border-b border-[var(--border)]">
                                                <div className="flex gap-6 items-center">
                                                    <div className="flex-1 h-24"><ResponsiveContainer width="100%" height="100%"><LineChart data={TEAM_CHART}><Line type="monotone" dataKey={m.name.split(' ')[0]} stroke={m.color} strokeWidth={2} dot={false} /><XAxis dataKey="week" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} /></LineChart></ResponsiveContainer></div>
                                                    <div className="flex gap-6 text-xs">
                                                        <div><p className="text-[var(--text-muted)]">Melhor call</p><p className="font-bold text-green-400">{m.avg_score + 6}/100</p></div>
                                                        <div><p className="text-[var(--text-muted)]">Pior call</p><p className="font-bold text-red-400">{Math.max(m.avg_score - 18, 30)}/100</p></div>
                                                        <div><p className="text-[var(--text-muted)]">Ação IA mais usada</p><p className="font-bold">🛡️ Contornar Objeção</p></div>
                                                    </div>
                                                </div>
                                            </td></tr>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                            <tr className="bg-blue-500/5 font-bold">
                                <td className="py-3 px-2 text-xs text-blue-400">Média da Equipe</td>
                                <td className="py-3 px-2 text-xs">{Math.round(MEMBERS.reduce((s, m) => s + m.calls, 0) / MEMBERS.length)}</td>
                                <td className="py-3 px-2 text-xs text-blue-400">{Math.round(MEMBERS.reduce((s, m) => s + m.avg_score, 0) / MEMBERS.length)}</td>
                                <td className="py-3 px-2 text-xs">{Math.round(MEMBERS.reduce((s, m) => s + m.close_rate, 0) / MEMBERS.length)}%</td>
                                <td className="py-3 px-2 text-xs">{Math.round(MEMBERS.reduce((s, m) => s + m.avg_duration, 0) / MEMBERS.length)} min</td>
                                <td colSpan={4}></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* SECTION 3: COMPARATIVE + RANKING */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <h3 className="text-sm font-bold text-[var(--text-1)] uppercase tracking-widest mb-4">📊 Evolução do Score da Equipe</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <LineChart data={TEAM_CHART} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="week" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <YAxis domain={[30, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{ fontSize: '11px' }} />
                            <Line type="monotone" dataKey="avg" stroke="#94a3b8" strokeWidth={3} strokeDasharray="5 5" name="Média" dot={false} />
                            {MEMBERS.map(m => <Line key={m.user_id} type="monotone" dataKey={m.name.split(' ')[0]} stroke={m.color} strokeWidth={2} name={m.name.split(' ')[0]} dot={false} />)}
                        </LineChart>
                    </ResponsiveContainer>
                </Card>

                <Card>
                    <h3 className="text-sm font-bold text-[var(--text-1)] uppercase tracking-widest mb-4">🏆 Ranking do Período</h3>
                    <div className="flex justify-center gap-4 mb-6">
                        {ranking.slice(0, 3).map((m, i) => (
                            <div key={m.user_id} className={`flex flex-col items-center ${i === 0 ? 'order-2 scale-110' : i === 1 ? 'order-1' : 'order-3'}`}>
                                <span className="text-2xl mb-1">{medals[i]}</span>
                                <div className={`${i === 0 ? 'w-14 h-14' : 'w-11 h-11'} rounded-full flex items-center justify-center font-bold text-white text-sm border-2`} style={{ backgroundColor: m.color, borderColor: i === 0 ? '#facc15' : i === 1 ? '#94a3b8' : '#cd7f32' }}>{m.init}</div>
                                <p className="text-xs font-bold mt-2 text-center">{m.name.split(' ')[0]}</p>
                                <p className={`text-xs font-mono font-bold ${m.avg_score >= 80 ? 'text-green-400' : 'text-amber-400'}`}>{m.avg_score}/100</p>
                            </div>
                        ))}
                    </div>
                    <div className="space-y-2">
                        {ranking.slice(3).map((m, i) => (
                            <div key={m.user_id} className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-[var(--bg-panel)]">
                                <span className="text-xs font-bold text-[var(--text-muted)] w-5">{i + 4}º</span>
                                <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ backgroundColor: m.color }}>{m.init}</div>
                                <span className="text-xs font-semibold flex-1">{m.name}</span>
                                <span className={`text-xs font-mono font-bold ${m.avg_score >= 80 ? 'text-green-400' : m.avg_score >= 60 ? 'text-amber-400' : 'text-red-400'}`}>{m.avg_score}/100</span>
                            </div>
                        ))}
                    </div>
                    {belowGoal.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-[var(--border)]">
                            <p className="text-xs font-bold text-red-400 mb-2">📉 Precisam de atenção</p>
                            {belowGoal.map(m => (
                                <div key={m.user_id} className="flex items-center justify-between py-1.5">
                                    <div className="flex items-center gap-2"><div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold text-white" style={{ backgroundColor: m.color }}>{m.init}</div><span className="text-xs">{m.name}</span></div>
                                    <Badge variant="red" className="text-[10px]">{m.avg_score}/100</Badge>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            </div>

            {/* SECTION 4: TEAM PATTERNS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card>
                    <h3 className="text-xs font-bold text-[var(--text-1)] uppercase tracking-widest mb-4">⚠️ Objeções Mais Comuns</h3>
                    <div className="space-y-3">
                        {TEAM_OBJECTIONS.map((o, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <span className="text-sm w-5">{o.icon}</span>
                                <span className="text-xs text-[var(--text-2)] w-24 truncate">{o.label}</span>
                                <div className="flex-1 h-2.5 bg-[var(--border)] rounded-full overflow-hidden"><div className="h-full bg-amber-500 rounded-full" style={{ width: `${(o.count / maxObj) * 100}%` }} /></div>
                                <span className="text-xs font-mono text-[var(--text-muted)] w-8 text-right">{o.count}</span>
                            </div>
                        ))}
                    </div>
                    <p className="text-xs text-[var(--text-2)] mt-4 pt-3 border-t border-[var(--border)]">💡 Objeção de preço é dominante — considere treinar a equipe em ancoragem de valor.</p>
                </Card>

                <Card>
                    <h3 className="text-xs font-bold text-[var(--text-1)] uppercase tracking-widest mb-4">📍 Funil da Equipe</h3>
                    <div className="space-y-2">
                        {TEAM_FUNNEL.map((f, i) => {
                            const drop = i > 0 ? TEAM_FUNNEL[i - 1].pct - f.pct : 0;
                            const drops = TEAM_FUNNEL.slice(1).map((_, j) => TEAM_FUNNEL[j].pct - TEAM_FUNNEL[j + 1].pct);
                            const isWorst = drop === Math.max(...drops) && drop > 0;
                            return (
                                <div key={i}>
                                    <div className="flex justify-between text-[10px] mb-1"><span className="text-[var(--text-2)]">{f.stage}</span><span className={isWorst ? 'text-red-400 font-bold' : 'text-[var(--text-muted)]'}>{f.pct}% ({f.count})</span></div>
                                    <div className="h-3 bg-[var(--border)] rounded-full overflow-hidden" style={{ width: `${f.pct}%` }}><div className={`h-full rounded-full ${isWorst ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: '100%' }} /></div>
                                </div>
                            );
                        })}
                    </div>
                    <p className="text-xs text-red-400 mt-4 pt-3 border-t border-[var(--border)]">🔴 Maior perda: Qualificação → Apresentação (38% conversão)</p>
                </Card>

                <Card>
                    <h3 className="text-xs font-bold text-[var(--text-1)] uppercase tracking-widest mb-4">🤖 Insights para o Gestor</h3>
                    <div className="space-y-3">
                        {TEAM_INSIGHTS.map((ins, i) => (
                            <div key={i} className="bg-[var(--bg-base)] border border-[var(--border)] rounded-xl p-3">
                                <p className="text-xs font-bold text-[var(--text-1)] mb-1">{ins.icon} {ins.title}</p>
                                <p className="text-[11px] text-[var(--text-2)] leading-relaxed">{ins.desc}</p>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* SECTION 5: GOALS */}
            <Card>
                <h3 className="text-sm font-bold text-[var(--text-1)] uppercase tracking-widest mb-5 flex items-center gap-2">🎯 Metas do Período</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {goals.map((g, idx) => {
                        const progress = g.inverse ? Math.min(100, (g.target / g.current) * 100) : Math.min(100, (g.current / g.target) * 100);
                        const barColor = progress >= 100 ? 'bg-green-500' : progress >= 80 ? 'bg-amber-500' : 'bg-red-500';
                        return (
                            <div key={g.metric} className="bg-[var(--bg-base)] border border-[var(--border)] rounded-xl p-4">
                                <div className="flex justify-between items-start mb-3">
                                    <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">{g.label}</span>
                                    <button onClick={() => { setEditingGoal(idx); setEditValue(String(g.target)); }} className="p-1 text-[var(--text-muted)] hover:text-blue-400 rounded"><Edit3 size={12} /></button>
                                </div>
                                <div className="flex items-baseline gap-2 mb-1">
                                    <span className="text-xl font-sora font-bold">{g.current}{g.unit}</span>
                                    <span className="text-xs text-[var(--text-muted)]">/ Meta: {editingGoal === idx ? (
                                        <span className="inline-flex items-center gap-1"><input value={editValue} onChange={e => setEditValue(e.target.value)} className="w-14 bg-[var(--bg-card)] border border-blue-500 rounded px-1 py-0.5 text-xs text-white" autoFocus onKeyDown={e => e.key === 'Enter' && saveGoal(idx)} /><button onClick={() => saveGoal(idx)} className="text-green-400"><Check size={12} /></button></span>
                                    ) : <span>{g.target}{g.unit}</span>}</span>
                                </div>
                                <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden"><div className={`h-full ${barColor} rounded-full transition-all`} style={{ width: `${progress}%` }} /></div>
                                <p className="text-[10px] text-[var(--text-muted)] mt-1">{Math.round(progress)}% da meta</p>
                            </div>
                        );
                    })}
                </div>
            </Card>

            {/* FEEDBACK MODAL */}
            {feedbackModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 fade-in">
                    <Card className="max-w-md w-full">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-lg font-sora font-bold">Enviar Feedback para {feedbackModal.name}</h2>
                                <p className="text-xs text-[var(--text-2)] mt-1">O feedback será exibido no perfil de {feedbackModal.name.split(' ')[0]}</p>
                            </div>
                            <button onClick={() => setFeedbackModal(null)} className="p-1 text-[var(--text-muted)] hover:text-white"><X size={18} /></button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-1.5 block">Tipo de Feedback</label>
                                <select value={feedbackType} onChange={e => setFeedbackType(e.target.value)} className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500">
                                    <option value="reconhecimento">👏 Reconhecimento</option>
                                    <option value="sugestao">💡 Sugestão de melhoria</option>
                                    <option value="alerta">⚠️ Alerta de desempenho</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-1.5 block">Mensagem</label>
                                <textarea value={feedbackMsg} onChange={e => setFeedbackMsg(e.target.value)} placeholder="Escreva seu feedback aqui..." rows={4} className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-3 py-2 text-sm text-white resize-none focus:outline-none focus:border-blue-500" />
                            </div>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <div onClick={() => setIncludeAI(!includeAI)} className={`w-10 h-5 rounded-full transition-colors relative ${includeAI ? 'bg-blue-500' : 'bg-[var(--border)]'}`}><div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${includeAI ? 'left-5' : 'left-0.5'}`} /></div>
                                <span className="text-xs text-[var(--text-1)]">Incluir dados da análise de IA</span>
                            </label>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <Button variant="secondary" className="flex-1" onClick={() => setFeedbackModal(null)}>Cancelar</Button>
                            <Button className="flex-1" onClick={() => { setFeedbackModal(null); setFeedbackMsg(''); }}>Enviar Feedback</Button>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}
