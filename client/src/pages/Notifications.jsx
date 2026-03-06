import React, { useState } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { Bell, CheckCircle2, AlertTriangle, Calendar, TrendingUp, Phone, FileText, Star, Users, Clock, ArrowLeft, Check, Trash2, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Notifications() {
    const navigate = useNavigate();
    const [activeFilter, setActiveFilter] = useState('todas');

    const [notifications, setNotifications] = useState([
        { id: 1, type: 'success', icon: CheckCircle2, title: 'Call finalizada com sucesso', desc: 'Empresa ABC Ltda — Score: 91/100. A call foi encerrada e a análise já está disponível para revisão.', time: 'Há 2 horas', date: 'Hoje', read: false },
        { id: 2, type: 'warning', icon: AlertTriangle, title: 'Follow-up pendente', desc: 'Tech Solutions SA aguarda retorno há 2 dias. Agende uma nova call ou envie um e-mail de follow-up.', time: 'Há 5 horas', date: 'Hoje', read: false },
        { id: 3, type: 'info', icon: Calendar, title: 'Call agendada para amanhã', desc: 'Distribuidora Norte — 09h15. Revise o contexto antes da call.', time: 'Há 1 dia', date: 'Ontem', read: false },
        { id: 4, type: 'metric', icon: TrendingUp, title: 'Sua taxa de fechamento subiu', desc: 'De 63% para 68% esta semana. Continue assim!', time: 'Há 2 dias', date: 'Ontem', read: true },
        { id: 5, type: 'info', icon: Phone, title: 'Nova call agendada', desc: 'LogTech Brasil — Sexta-feira, 15h00. Call de apresentação de produto.', time: 'Há 3 dias', date: '20/02/2026', read: true },
        { id: 6, type: 'success', icon: FileText, title: 'Relatório semanal disponível', desc: 'Seu relatório de performance da semana 08 está pronto para download.', time: 'Há 3 dias', date: '20/02/2026', read: true },
        { id: 7, type: 'warning', icon: Clock, title: 'Call perdida', desc: 'Construtora Horizonte — A call agendada para 14h não foi atendida.', time: 'Há 4 dias', date: '19/02/2026', read: true },
        { id: 8, type: 'metric', icon: Star, title: 'Novo recorde pessoal', desc: 'Você atingiu score 95 na call com DataFlow SA. Parabéns!', time: 'Há 5 dias', date: '18/02/2026', read: true },
        { id: 9, type: 'info', icon: Users, title: 'Novo membro no time', desc: 'Carla Mendes foi adicionada ao time de vendas.', time: 'Há 6 dias', date: '17/02/2026', read: true },
    ]);

    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const markAsRead = (id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const deleteNotification = (id, e) => {
        e.stopPropagation();
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const filters = [
        { key: 'todas', label: 'Todas' },
        { key: 'nao-lidas', label: 'Não lidas' },
        { key: 'success', label: 'Sucesso' },
        { key: 'warning', label: 'Alertas' },
        { key: 'info', label: 'Informações' },
        { key: 'metric', label: 'Métricas' },
    ];

    const filteredNotifications = notifications.filter(n => {
        if (activeFilter === 'todas') return true;
        if (activeFilter === 'nao-lidas') return !n.read;
        return n.type === activeFilter;
    });

    const colorMap = {
        success: { text: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20' },
        warning: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
        info: { text: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
        metric: { text: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
    };

    // Group notifications by date
    const grouped = filteredNotifications.reduce((acc, n) => {
        if (!acc[n.date]) acc[n.date] = [];
        acc[n.date].push(n);
        return acc;
    }, {});

    return (
        <div className="p-8 max-w-4xl mx-auto w-full">
            {/* HEADER */}
            <header className="mb-8">
                <button
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 font-medium mb-4 transition-colors"
                >
                    <ArrowLeft size={16} /> Voltar ao Dashboard
                </button>

                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                                <Bell size={22} className="text-blue-400" />
                            </div>
                            <h1 className="text-3xl font-sora font-bold text-[var(--text-1)]">Notificações</h1>
                            {unreadCount > 0 && (
                                <Badge variant="amber" className="text-sm font-bold px-3 py-1">{unreadCount} não lidas</Badge>
                            )}
                        </div>
                        <p className="text-[var(--text-2)] ml-[52px]">Acompanhe todas as atualizações, alertas e métricas do seu dia</p>
                    </div>
                    {unreadCount > 0 && (
                        <Button variant="secondary" className="gap-2 text-sm" onClick={markAllRead}>
                            <Check size={16} />
                            Marcar todas como lidas
                        </Button>
                    )}
                </div>
            </header>

            {/* FILTERS */}
            <div className="flex gap-2 mb-6 flex-wrap">
                {filters.map(f => (
                    <button
                        key={f.key}
                        onClick={() => setActiveFilter(f.key)}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${activeFilter === f.key
                                ? 'bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)]'
                                : 'bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-2)] hover:text-white hover:border-[var(--border-accent)]'
                            }`}
                    >
                        {f.label}
                        {f.key === 'nao-lidas' && unreadCount > 0 && (
                            <span className="ml-2 bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded-full text-[10px] font-bold">{unreadCount}</span>
                        )}
                    </button>
                ))}
            </div>

            {/* NOTIFICATIONS LIST */}
            {Object.keys(grouped).length === 0 ? (
                <Card className="flex flex-col items-center justify-center py-16">
                    <div className="w-16 h-16 rounded-full bg-[var(--bg-panel)] flex items-center justify-center mb-4">
                        <Bell size={28} className="text-[var(--text-muted)]" />
                    </div>
                    <h3 className="text-lg font-sora font-bold text-[var(--text-1)] mb-2">Nenhuma notificação</h3>
                    <p className="text-sm text-[var(--text-2)]">
                        {activeFilter === 'nao-lidas' ? 'Todas as notificações foram lidas!' : 'Não há notificações nesta categoria.'}
                    </p>
                </Card>
            ) : (
                <div className="space-y-6">
                    {Object.entries(grouped).map(([date, items]) => (
                        <div key={date}>
                            <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-3 pl-1">{date}</h3>
                            <div className="space-y-2">
                                {items.map(notif => {
                                    const colors = colorMap[notif.type] || colorMap.info;
                                    return (
                                        <Card
                                            key={notif.id}
                                            className={`flex items-start gap-4 p-4 cursor-pointer group transition-all duration-200 hover:border-[var(--border-accent)] ${!notif.read ? `border-l-4 ${colors.border} bg-blue-500/[0.02]` : ''
                                                }`}
                                            onClick={() => markAsRead(notif.id)}
                                        >
                                            <div className={`w-10 h-10 rounded-xl ${colors.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                                                <notif.icon size={20} className={colors.text} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <p className={`text-sm font-bold ${!notif.read ? 'text-white' : 'text-[var(--text-1)]'}`}>{notif.title}</p>
                                                    {!notif.read && <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 animate-pulse" />}
                                                </div>
                                                <p className="text-sm text-[var(--text-2)] leading-relaxed">{notif.desc}</p>
                                                <p className="text-[11px] text-[var(--text-muted)] mt-2 font-mono">{notif.time}</p>
                                            </div>
                                            <button
                                                onClick={(e) => deleteNotification(notif.id, e)}
                                                className="p-2 text-[var(--text-muted)] hover:text-red-400 rounded-lg hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                                                title="Remover notificação"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </Card>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
