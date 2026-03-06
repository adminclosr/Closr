import React, { useState, useRef, useEffect } from 'react';
import { Bell, Phone, Activity, Clock, ShieldCheck, ChevronRight, Star, X, CheckCircle2, AlertTriangle, Calendar, TrendingUp } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
    const navigate = useNavigate();
    const [showNotifications, setShowNotifications] = useState(false);
    const notifRef = useRef(null);

    const [notifications, setNotifications] = useState([
        { id: 1, type: 'success', icon: CheckCircle2, title: 'Call finalizada com sucesso', desc: 'Empresa ABC Ltda — Score: 91/100', time: 'Há 2 horas', read: false },
        { id: 2, type: 'warning', icon: AlertTriangle, title: 'Follow-up pendente', desc: 'Tech Solutions SA aguarda retorno há 2 dias', time: 'Há 5 horas', read: false },
        { id: 3, type: 'info', icon: Calendar, title: 'Call agendada para amanhã', desc: 'Distribuidora Norte — 09h15', time: 'Há 1 dia', read: false },
        { id: 4, type: 'metric', icon: TrendingUp, title: 'Sua taxa de fechamento subiu', desc: 'De 63% para 68% esta semana', time: 'Há 2 dias', read: true },
    ]);

    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const markAsRead = (id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    // Close on outside click
    useEffect(() => {
        const handler = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setShowNotifications(false);
            }
        };
        if (showNotifications) document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [showNotifications]);

    const metrics = [
        { label: 'Calls Hoje', value: '3', trend: '↑ 1 vs ontem', trendColor: 'text-green-400', type: 'sparkline' },
        { label: 'Taxa de Fechamento', value: '68%', trend: '↑ 5% este mês', trendColor: 'text-green-400', type: 'progress', progress: 68 },
        { label: 'Tempo Médio de Call', value: '18 min', trend: '↓ 3min vs sem.', trendColor: 'text-green-400', type: 'barchart' },
        { label: 'Índice Confiança IA', value: '87/100', subtitle: 'Excelente desempenho', type: 'circular', progress: 87 }
    ];

    const recentCalls = [
        { id: '1', init: 'AB', name: 'Empresa ABC Ltda', time: 'Hoje, 14h30', duration: '22 min', status: 'Fechado', score: 91, badgeColor: 'green' },
        { id: '2', init: 'TS', name: 'Tech Solutions SA', time: 'Ontem, 10h00', duration: '35 min', status: 'Follow-up', score: 74, badgeColor: 'amber' },
        { id: '3', init: 'DN', name: 'Distribuidora Norte', time: '18/02, 09h15', duration: '12 min', status: 'Não avançou', score: 58, badgeColor: 'red' },
    ];

    return (
        <div className="p-8 max-w-6xl mx-auto w-full">
            {/* HEADER */}
            <header className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-3xl font-sora font-bold text-[var(--text-1)] mb-2">Bom dia, Ricardo 👋</h1>
                    <p className="text-[var(--text-2)]">Você tem <span className="text-white font-medium">3</span> calls agendadas hoje</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="relative" ref={notifRef}>
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            className="relative w-10 h-10 rounded-full bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-center hover:bg-[var(--bg-panel)] transition-colors"
                        >
                            <Bell size={20} className="text-[var(--text-2)]" />
                            {unreadCount > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 rounded-full border-2 border-[var(--bg-base)] text-[10px] font-bold flex items-center justify-center text-white px-1">
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        {/* NOTIFICATION POPUP */}
                        {showNotifications && (
                            <div className="absolute right-0 top-14 w-[380px] bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl shadow-2xl shadow-black/50 z-50 overflow-hidden fade-in">
                                <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-sora font-bold text-white text-base">Notificações</h3>
                                        {unreadCount > 0 && (
                                            <span className="bg-red-500/20 text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-full">{unreadCount} novas</span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {unreadCount > 0 && (
                                            <button onClick={markAllRead} className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors">Marcar todas como lidas</button>
                                        )}
                                        <button onClick={() => setShowNotifications(false)} className="p-1 text-[var(--text-muted)] hover:text-white rounded-lg hover:bg-[var(--bg-panel)] transition-colors">
                                            <X size={16} />
                                        </button>
                                    </div>
                                </div>
                                <div className="max-h-[360px] overflow-y-auto">
                                    {notifications.map((notif) => {
                                        const colorMap = { success: 'text-green-400 bg-green-500/10', warning: 'text-amber-400 bg-amber-500/10', info: 'text-blue-400 bg-blue-500/10', metric: 'text-purple-400 bg-purple-500/10' };
                                        const colors = colorMap[notif.type] || colorMap.info;
                                        const [textColor, bgColor] = colors.split(' ');
                                        return (
                                            <div
                                                key={notif.id}
                                                onClick={() => markAsRead(notif.id)}
                                                className={`flex items-start gap-3 px-5 py-4 border-b border-[var(--border)] cursor-pointer hover:bg-[var(--bg-panel)] transition-colors ${!notif.read ? 'bg-blue-500/5' : ''
                                                    }`}
                                            >
                                                <div className={`w-9 h-9 rounded-full ${bgColor} flex items-center justify-center shrink-0 mt-0.5`}>
                                                    <notif.icon size={18} className={textColor} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <p className={`text-sm font-semibold truncate ${!notif.read ? 'text-white' : 'text-[var(--text-1)]'}`}>{notif.title}</p>
                                                        {!notif.read && <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />}
                                                    </div>
                                                    <p className="text-xs text-[var(--text-2)] mt-0.5 truncate">{notif.desc}</p>
                                                    <p className="text-[10px] text-[var(--text-muted)] mt-1 font-mono">{notif.time}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="px-5 py-3 border-t border-[var(--border)] bg-[var(--bg-panel)]">
                                    <button onClick={() => { setShowNotifications(false); navigate('/notifications'); }} className="text-sm text-blue-400 hover:text-blue-300 font-medium w-full text-center transition-colors">Ver todas as notificações</button>
                                </div>
                            </div>
                        )}
                    </div>
                    <Button onClick={() => navigate('/context')} className="gap-2">
                        <Phone size={18} />
                        Nova Call
                    </Button>
                </div>
            </header>

            {/* METRICS ROW */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {metrics.map((m, idx) => (
                    <Card key={idx} className="flex flex-col">
                        <div className="flex justify-between items-start mb-4">
                            <span className="text-3xl font-sora font-bold">
                                {m.value.replace(' min', '')}{m.value.includes(' min') && <span className="text-sm font-normal text-[var(--text-2)] ml-1">min</span>}
                                {m.value.includes('/100') && <span className="text-sm font-normal text-[var(--text-2)] ml-1">/100</span>}
                            </span>
                            {m.trend && <Badge variant={m.trendColor === 'text-green-400' ? 'green' : 'amber'}>{m.trend}</Badge>}
                            {m.type === 'circular' && (
                                <div className="relative w-10 h-10 flex items-center justify-center">
                                    <svg className="w-10 h-10 transform -rotate-90">
                                        <circle cx="20" cy="20" r="16" fill="transparent" stroke="var(--border)" strokeWidth="4" />
                                        <circle cx="20" cy="20" r="16" fill="transparent" stroke="var(--purple)" strokeWidth="4" strokeDasharray={`${m.progress} 100`} />
                                    </svg>
                                    <ShieldCheck size={16} className="absolute text-[var(--purple)]" />
                                </div>
                            )}
                        </div>

                        <div className="mt-auto">
                            {m.type === 'progress' && (
                                <div className="w-full h-1.5 bg-[var(--border)] rounded-full mb-3">
                                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${m.progress}%` }}></div>
                                </div>
                            )}
                            {m.type === 'sparkline' && (
                                <div className="h-6 w-full flex items-end gap-1 mb-2">
                                    <div className="w-1/4 bg-green-500/50 rounded-t h-[40%]"></div>
                                    <div className="w-1/4 bg-green-500/70 rounded-t h-[60%]"></div>
                                    <div className="w-1/4 bg-green-500/90 rounded-t h-[80%]"></div>
                                    <div className="w-1/4 bg-green-500 rounded-t h-[100%]"></div>
                                </div>
                            )}
                            {m.type === 'barchart' && (
                                <div className="h-6 w-full flex items-end gap-1 mb-2">
                                    <div className="w-1/3 bg-[var(--border)] rounded-t h-[80%]"></div>
                                    <div className="w-1/3 bg-[var(--border)] rounded-t h-[60%]"></div>
                                    <div className="w-1/3 bg-blue-500 rounded-t h-[40%]"></div>
                                </div>
                            )}
                            <h3 className="text-sm font-medium text-[var(--text-2)]">{m.label}</h3>
                            {m.subtitle && <p className="text-xs text-[var(--text-muted)] mt-1">{m.subtitle}</p>}
                        </div>
                    </Card>
                ))}
            </div>

            {/* INICIAR CALL SECTION */}
            <Card className="flex flex-col items-center justify-center py-16 mb-10 bg-gradient-to-b from-[var(--bg-card)] to-[var(--bg-base)] border-[var(--border-accent)] relative overflow-hidden group">
                <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                <button
                    onClick={() => navigate('/context')}
                    className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.5)] mb-6 animate-pulse-ring cursor-pointer hover:scale-105 transition-transform"
                >
                    <Phone size={36} className="text-white" fill="white" />
                </button>
                <h2 className="text-3xl font-sora font-bold tracking-wider mb-2">INICIAR CALL</h2>
                <p className="text-[var(--text-2)] text-center max-w-sm mb-6">
                    Pressione para ativar o assistente de vendas em tempo real
                </p>
                <Button variant="secondary" className="gap-2 text-sm rounded-full bg-[var(--bg-panel)]" onClick={() => navigate('/context')}>
                    <span className="text-lg leading-none">⚙️</span>
                    Configurar contexto antes de iniciar
                </Button>
            </Card>

            {/* ÚLTIMAS CALLS SECTION */}
            <div>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-sora font-bold">Últimas Calls</h2>
                    <button className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-1" onClick={() => navigate('/calls')}>
                        Ver todas <ChevronRight size={16} />
                    </button>
                </div>

                <div className="flex flex-col gap-3">
                    {recentCalls.map((call) => (
                        <Card key={call.id} className="flex items-center p-4 hover:border-[var(--border-accent)]">
                            <div className="w-10 h-10 rounded-full flex flex-shrink-0 items-center justify-center font-bold text-sm" style={{
                                backgroundColor: `var(--${call.badgeColor === 'green' ? 'green' : call.badgeColor === 'amber' ? 'amber' : 'red'})`,
                                color: '#fff', opacity: 0.9
                            }}>
                                {call.init}
                            </div>

                            <div className="ml-4 flex-1">
                                <h4 className="font-bold text-white">{call.name}</h4>
                                <div className="flex items-center text-xs text-[var(--text-2)] gap-2 mt-1">
                                    <span>{call.time}</span>
                                    <span className="w-1 h-1 bg-[var(--text-muted)] rounded-full"></span>
                                    <span>{call.duration}</span>
                                </div>
                            </div>

                            <div className="hidden md:flex flex-col items-end mx-8">
                                <Badge variant={call.badgeColor} className="mb-1">
                                    {call.badgeColor === 'green' && '✅ '}
                                    {call.badgeColor === 'amber' && '🔄 '}
                                    {call.badgeColor === 'red' && '❌ '}
                                    {call.status}
                                </Badge>
                            </div>

                            <div className="flex items-center gap-2 mr-8">
                                <Star size={16} className={call.score >= 80 ? 'text-amber-400 fill-amber-400' : 'text-[var(--text-muted)]'} />
                                <span className="font-bold font-mono">{call.score}<span className="text-[var(--text-2)] font-sans font-normal text-xs">/100</span></span>
                            </div>

                            <Button variant="secondary" size="sm" onClick={() => navigate(`/calls/${call.id}`)}>
                                Ver análise
                            </Button>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}
