import React, { useState } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { Calendar as CalendarIcon, RefreshCw, Phone, Clock, Percent, Video, CheckCircle2, Users, Bell, Play, Settings, Link2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../components/common/Toast';
import { useUser } from '@clerk/react';

export default function Agenda() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const toast = useToast();
    const { user } = useUser();
    const toastShownRef = React.useRef(false);
    const [selectedDay, setSelectedDay] = useState(1);
    const [customDate, setCustomDate] = useState(null);
    const [internalIsSalesCall, setInternalIsSalesCall] = useState(false);
    const [isCalendarConnected, setIsCalendarConnected] = useState(false);
    const [events, setEvents] = useState([]);
    const [metrics, setMetrics] = useState({ totalCalls: 0, pendingCalls: 0, completedCalls: 0 });
    const [isLoading, setIsLoading] = useState(true);

    // Generates the current week (Sunday to Saturday) dynamically
    const days = React.useMemo(() => {
        const result = [];
        const today = new Date();
        const currentDay = today.getDay(); // 0 is Sunday

        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - currentDay);

        const shortDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

        for (let i = 0; i < 7; i++) {
            const d = new Date(startOfWeek);
            d.setDate(startOfWeek.getDate() + i);
            result.push({
                id: i + 1,
                label: `${shortDays[i]} ${d.getDate()}`,
                dateString: d.toISOString().split('T')[0] // local time string for API queries
            });
        }
        return result;
    }, []);

    // Definição do selectedDay precisa iniciar com o dia atual
    React.useEffect(() => {
        const todayId = new Date().getDay() + 1; // 1 to 7 corresponding to our array
        if (selectedDay === 1 && !customDate) {
            setSelectedDay(todayId);
        }
    }, [customDate, selectedDay]);

    const handleDateSelect = (e) => {
        const dateVal = e.target.value;
        if (!dateVal) return;

        const [year, month, day] = dateVal.split('-').map(Number);
        const formattedDate = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;

        setCustomDate(formattedDate);
        setSelectedDay('custom');
    };

    const handleDayClick = (id) => {
        setSelectedDay(id);
        setCustomDate(null);
    };

    const fetchAgenda = React.useCallback(async () => {
        if (!user) return;
        setIsLoading(true);

        try {
            // Determine which date to pass to the API
            let dateParam = '';
            if (customDate) {
                // transform DD/MM/YYYY back to YYYY-MM-DD
                const [d, m, y] = customDate.split('/');
                dateParam = `${y}-${m}-${d}`;
            } else {
                const dayObj = days.find(d => d.id === selectedDay);
                if (dayObj) {
                    dateParam = dayObj.dateString;
                }
            }

            const res = await fetch(`http://localhost:3001/api/calendar/today?userId=${user.id}&date=${dateParam}`);
            const data = await res.json();
            setIsCalendarConnected(data.connected);
            if (data.connected) {
                setEvents(data.events || []);
                setMetrics({
                    totalCalls: data.totalCalls || 0,
                    pendingCalls: data.pendingCalls || 0,
                    completedCalls: data.completedCalls || 0
                });
            }
        } catch (error) {
            console.error('Failed to fetch agenda', error);
        } finally {
            setIsLoading(false);
        }
    }, [user, selectedDay, customDate, days]);

    React.useEffect(() => {
        fetchAgenda();
    }, [fetchAgenda]);

    const handleSync = () => {
        fetchAgenda();
        toast('✅ Agenda sincronizada com sucesso!', 'success');
    };

    const handleMarkAsSalesCall = () => {
        setInternalIsSalesCall(true);
        toast('📞 Marcada como call de vendas!', 'success');
    };

    const handleConnectGoogle = () => {
        if (!user) {
            toast('Erro: Usuário não autenticado', 'error');
            return;
        }

        // Em um app real usaríamos organization ou gerenciaríamos B2B context
        // Por ora, usaremos o orgId hardcoded ou do Clerk caso exista usaremos userId como orgId fake 
        const orgId = user.organizationMemberships?.[0]?.organization?.id || user.id;

        // Redireciona para o backend
        window.location.href = `http://localhost:3001/api/google/auth?userId=${user.id}&orgId=${orgId}`;
    };

    const handleDisconnectGoogle = () => {
        // Idealmente teriamos uma rota no backend para deletar a conexão, por hora apenas UI state
        setIsCalendarConnected(false);
        setEvents([]);
        toast('🔌 Agenda desconectada', 'info');
    };

    // Pega parâmetros de URL para exibir toasters (sucesso pós auth)
    React.useEffect(() => {
        if (toastShownRef.current) return;

        const status = searchParams.get('status');
        if (status === 'connected') {
            toastShownRef.current = true;
            setIsCalendarConnected(true);
            toast('🎉 Google Calendar conectado com sucesso!', 'success');
            setSearchParams({}, { replace: true });
        } else if (status === 'error') {
            toastShownRef.current = true;
            toast('❌ Falha ao conectar Google Calendar.', 'error');
            setSearchParams({}, { replace: true });
        }
    }, [searchParams, setSearchParams, toast]);

    return (
        <div className="p-8 max-w-5xl mx-auto w-full fade-in">
            {/* HEADER */}
            <header className="flex justify-between items-end mb-10">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <CalendarIcon size={32} className="text-blue-500" />
                        <h1 className="text-3xl font-sora font-bold text-[var(--text-1)]">Agenda</h1>
                    </div>
                    <p className="text-[var(--text-2)] text-lg">Suas próximas reuniões do dia</p>
                </div>
                <div className="flex items-center gap-4 text-sm">
                    {isCalendarConnected ? (
                        <>
                            <Button variant="secondary" className="gap-2 text-sm bg-transparent border-red-500/20 text-red-400 hover:bg-red-500/10" onClick={handleDisconnectGoogle}>
                                Desconectar
                            </Button>
                            <span className="text-[var(--text-muted)]">Sincronizado via Google</span>
                            <Button variant="secondary" className="gap-2 text-sm bg-transparent border-none hover:bg-[var(--bg-panel)]" onClick={handleSync}>
                                <RefreshCw size={16} /> Atualizar
                            </Button>
                        </>
                    ) : (
                        <Button
                            variant="secondary"
                            className="gap-2 text-sm border-blue-500/50 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                            onClick={handleConnectGoogle}
                        >
                            <Link2 size={16} /> Conectar Google Calendar
                        </Button>
                    )}
                </div>
            </header>

            {/* METRICS ROW */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <Card className="flex items-center gap-4 bg-gradient-to-br from-[var(--bg-card)] to-[#0A0E17]">
                    <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                        <Phone size={24} fill="currentColor" />
                    </div>
                    <div>
                        <div className="text-[var(--text-2)] font-medium text-sm mb-1 text-blue-200/60 uppercase tracking-widest">Calls de Vendas</div>
                        <div className="text-3xl font-sora font-bold">3</div>
                    </div>
                </Card>
                <Card className="flex items-center gap-4 bg-gradient-to-br from-[var(--bg-card)] to-[#0A0E17]">
                    <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
                        <Clock size={24} />
                    </div>
                    <div>
                        <div className="text-[var(--text-2)] font-medium text-sm mb-1 text-purple-200/60 uppercase tracking-widest">Tempo em Calls</div>
                        <div className="text-3xl font-sora font-bold">1h 45m</div>
                    </div>
                </Card>
                <Card className="flex items-center gap-4 bg-gradient-to-br from-[var(--bg-card)] to-[#0A0E17]">
                    <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                        <Percent size={24} />
                    </div>
                    <div>
                        <div className="text-[var(--text-2)] font-medium text-sm mb-1 text-green-200/60 uppercase tracking-widest">Taxa do Dia</div>
                        <div className="text-3xl font-sora font-bold">33%</div>
                    </div>
                </Card>
            </div>

            {/* DAY NAVIGATION */}
            <div className="flex flex-wrap items-center gap-3 mb-10 pb-2">
                {days.map(d => (
                    <button
                        key={d.id}
                        onClick={() => handleDayClick(d.id)}
                        className={`min-w-[100px] py-3 rounded-full font-bold tracking-wide transition-colors whitespace-nowrap px-4 ${d.id === selectedDay && !customDate
                            ? 'bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]'
                            : 'bg-[var(--bg-panel)] text-[var(--text-2)] border border-[var(--border)] hover:bg-[var(--bg-card)] hover:text-white'
                            }`}
                    >
                        {d.label}
                    </button>
                ))}

                <div className="flex items-center gap-3">
                    <label className={`relative flex items-center justify-center shrink-0 cursor-pointer transition-colors border group ${customDate ? 'w-12 h-[46px] rounded-full bg-blue-500/20 text-blue-400 border-blue-500/50' : 'w-12 h-[46px] rounded-full bg-[var(--bg-panel)] text-[var(--text-2)] border-[var(--border)] hover:bg-[var(--bg-card)] hover:text-white'}`}>
                        <input
                            type="date"
                            onChange={handleDateSelect}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 block [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                            title="Escolher uma data"
                        />
                        <CalendarIcon size={20} />
                    </label>

                    {customDate && (
                        <div className="h-[46px] px-5 flex items-center justify-center rounded-full font-bold tracking-wide bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.5)] whitespace-nowrap">
                            {customDate}
                        </div>
                    )}
                </div>
            </div>

            {/* TIMELINE */}
            <div className="relative border-l-2 border-[var(--border)] ml-16 pl-8 space-y-8 pb-12">
                <div className="absolute top-[48%] left-[-9px] w-[16px] h-[16px] bg-red-500 rounded-full border-4 border-[#0B0F1A] z-10 shadow-[0_0_10px_rgba(239,68,68,1)] animate-pulse-ring hidden"></div>

                {isLoading ? (
                    <div className="py-12 text-center text-[var(--text-muted)]">Carregando agenda...</div>
                ) : !isCalendarConnected ? (
                    <div className="py-12 text-center">
                        <CalendarIcon size={48} className="mx-auto text-[var(--text-muted)] mb-4 opacity-50" />
                        <h3 className="text-xl font-sora font-semibold text-[var(--text-2)] mb-2">Agenda não conectada</h3>
                        <p className="text-[var(--text-muted)] mb-6 max-w-md mx-auto">Conecte sua conta do Google Calendar para ter controle de todas as suas reuniões e usar o Assistente IA diretamente nas suas calls.</p>
                        <Button className="mx-auto" onClick={handleConnectGoogle}><Link2 size={18} className="mr-2" /> Conectar Google Calendar</Button>
                    </div>
                ) : events.length === 0 ? (
                    <div className="py-12 text-center">
                        <CheckCircle2 size={48} className="mx-auto text-[#0B0F1A] fill-green-500 mb-4 opacity-80" />
                        <h3 className="text-xl font-sora font-semibold text-[var(--text-2)] mb-2">Nenhuma reunião identificada</h3>
                        <p className="text-[var(--text-muted)]">Você não tem eventos agendados para esta data no seu Google Calendar.</p>
                    </div>
                ) : (
                    events.map((event, index) => (
                        <div key={event.id} className={`relative ${!event.isPast && !event.isNext ? 'opacity-80 hover:opacity-100' : ''} transition-opacity`}>
                            <div className={`absolute -left-[108px] top-4 text-right w-[60px] font-mono font-bold ${event.isNext ? 'text-white' : 'text-[var(--text-muted)]'}`}>
                                {event.startTime}
                            </div>

                            <Card className={`border-l-4 ${event.isPast ? 'border-l-green-500 bg-[var(--bg-card)]/80' : event.isNext ? 'border-l-amber-500 border-[var(--amber)] shadow-[0_0_30px_rgba(245,158,11,0.15)] bg-[#111622] scale-[1.02]' : 'border-l-blue-500 bg-[var(--bg-card)]'} ${!event.isPast && !event.isNext ? 'p-4' : ''}`}>
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className={`font-sora font-bold ${event.isNext ? 'text-2xl text-white' : 'text-lg'}`}>{event.title}</h3>
                                            {event.isPast && <Badge variant="green" className="gap-1"><CheckCircle2 size={12} /> Concluída</Badge>}
                                        </div>
                                        <div className={`flex items-center gap-4 text-sm ${event.isNext ? 'text-[var(--text-1)] font-medium' : 'text-[var(--text-2)]'}`}>
                                            <span className="flex items-center gap-1.5"><Video size={16} className="text-blue-400" /> {event.platform}</span>
                                            <span className="flex items-center gap-1.5"><Clock size={16} /> {event.durationOptions}</span>
                                        </div>
                                    </div>
                                    {event.isNext && (
                                        <Badge variant="amber" className="text-sm px-3 py-1 font-bold shadow-[0_0_15px_rgba(245,158,11,0.2)] animate-pulse-ring gap-2">
                                            <Bell size={14} /> Próxima
                                        </Badge>
                                    )}
                                </div>

                                {event.isNext && (
                                    <>
                                        <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-lg flex items-start gap-3 mt-4 mb-6">
                                            <span className="text-xl leading-none">💡</span>
                                            <p className="text-sm text-amber-200/90 leading-relaxed">
                                                Dica: configure o contexto da reunião antes de iniciar para que a IA possa fornecer sugestões precisas.
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Button size="lg" className="flex-1 gap-2 text-lg shadow-[0_0_20px_rgba(59,130,246,0.3)]" onClick={() => navigate('/context')}>
                                                <Play size={20} fill="currentColor" /> Iniciar Call com IA
                                            </Button>
                                            <Button variant="secondary" size="lg" className="gap-2 px-6" onClick={() => navigate('/context')}>
                                                <Settings size={20} /> Configurar contexto
                                            </Button>
                                        </div>
                                    </>
                                )}

                                {!event.isNext && !event.isPast && (
                                    <div className="mt-4 flex gap-3">
                                        <button className="text-xs text-blue-400 hover:text-blue-300 font-medium" onClick={handleMarkAsSalesCall}>Transformar em call de vendas</button>
                                    </div>
                                )}

                                {event.isPast && (
                                    <div className="mt-4">
                                        <Button variant="secondary" size="sm" onClick={() => navigate('/calls/1')}>📊 Ver análise</Button>
                                    </div>
                                )}
                            </Card>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
