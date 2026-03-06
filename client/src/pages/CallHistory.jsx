import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Download, Phone, MoreHorizontal, ChevronLeft, ChevronRight, X, Trash2, Eye, FileText } from 'lucide-react';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useToast } from '../components/common/Toast';

const MOCK_CALLS = [
    { id: '1', empresa: 'Empresa ABC Ltda', contato: 'João Silva', data: 'Hoje, 14h30', duracao: '22 min', duracaoMin: 22, produto: 'Plataforma XYZ', estagio: '💡 Apresentação', objecoes: 2, iaAtiva: true, score: 91, status: 'Fechado', timestamp: 6 },
    { id: '2', empresa: 'Tech Solutions SA', contato: 'Marcos Costa', data: 'Ontem, 10h00', duracao: '35 min', duracaoMin: 35, produto: 'ERP Enterprise', estagio: '🛡️ Negociação', objecoes: 0, iaAtiva: true, score: 74, status: 'Follow-up', timestamp: 5 },
    { id: '3', empresa: 'Distribuidora Norte', contato: 'Ana Souza', data: '18/02, 09h15', duracao: '12 min', duracaoMin: 12, produto: undefined, estagio: '🔍 Descoberta', objecoes: 1, iaAtiva: false, score: 58, status: 'Não avançou', timestamp: 4 },
    { id: '4', empresa: 'Logística Express', contato: 'Carlos Mendes', data: '17/02, 16h45', duracao: '45 min', duracaoMin: 45, produto: 'Módulo Frota', estagio: '🤝 Fechamento', objecoes: 0, iaAtiva: true, score: 95, status: 'Fechado', timestamp: 3 },
    { id: '5', empresa: 'Construtora Horizonte', contato: 'Beatriz Lima', data: '15/02, 11h20', duracao: '28 min', duracaoMin: 28, produto: 'Plataforma XYZ', estagio: '💡 Apresentação', objecoes: 3, iaAtiva: true, score: 65, status: 'Follow-up', timestamp: 2 },
    { id: '6', empresa: 'DataFlow Systems', contato: 'Paulo Ferreira', data: '14/02, 09h00', duracao: '18 min', duracaoMin: 18, produto: 'Analytics Pro', estagio: '🔍 Descoberta', objecoes: 1, iaAtiva: true, score: 82, status: 'Fechado', timestamp: 1 },
];

const COLORS = ['bg-blue-600', 'bg-green-600', 'bg-purple-600', 'bg-amber-600', 'bg-teal-600', 'bg-orange-600'];
const ITEMS_PER_PAGE = 4;

const getInitials = (name) => name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
const getAvatarColor = (name) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return COLORS[Math.abs(hash) % COLORS.length];
};

export default function CallHistory() {
    const navigate = useNavigate();
    const toast = useToast();
    const [searchTerm, setSearchTerm] = useState('');
    const [dateFilter, setDateFilter] = useState('Últimos 30 dias');
    const [statusFilter, setStatusFilter] = useState('Todos os status');
    const [scoreFilter, setScoreFilter] = useState('Qualquer score');
    const [sortFilter, setSortFilter] = useState('Mais recentes');
    const [currentPage, setCurrentPage] = useState(1);
    const [menuOpen, setMenuOpen] = useState(null);

    const isFiltered = searchTerm || dateFilter !== 'Últimos 30 dias' || statusFilter !== 'Todos os status' || scoreFilter !== 'Qualquer score';

    const clearFilters = () => {
        setSearchTerm(''); setDateFilter('Últimos 30 dias'); setStatusFilter('Todos os status'); setScoreFilter('Qualquer score');
        setCurrentPage(1);
    };

    const filteredCalls = useMemo(() => {
        let result = [...MOCK_CALLS];
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(c => c.empresa.toLowerCase().includes(term) || c.contato.toLowerCase().includes(term));
        }
        if (statusFilter === '✅ Fechado') result = result.filter(c => c.status === 'Fechado');
        else if (statusFilter === '🔄 Follow-up') result = result.filter(c => c.status === 'Follow-up');
        else if (statusFilter === '❌ Não avançou') result = result.filter(c => c.status === 'Não avançou');

        if (scoreFilter === '⭐ Acima de 80') result = result.filter(c => c.score >= 80);
        else if (scoreFilter === '⭐ Entre 60-80') result = result.filter(c => c.score >= 60 && c.score < 80);
        else if (scoreFilter === '⭐ Abaixo de 60') result = result.filter(c => c.score < 60);

        if (sortFilter === 'Mais recentes') result.sort((a, b) => b.timestamp - a.timestamp);
        else if (sortFilter === 'Mais antigos') result.sort((a, b) => a.timestamp - b.timestamp);
        else if (sortFilter === 'Maior score') result.sort((a, b) => b.score - a.score);
        else if (sortFilter === 'Menor score') result.sort((a, b) => a.score - b.score);
        else if (sortFilter === 'Mais longa') result.sort((a, b) => b.duracaoMin - a.duracaoMin);

        return result;
    }, [searchTerm, statusFilter, scoreFilter, sortFilter, dateFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredCalls.length / ITEMS_PER_PAGE));
    const paginatedCalls = filteredCalls.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const handleExport = () => {
        const header = 'Empresa,Contato,Data,Duração,Produto,Estágio,Objeções,IA Ativa,Score,Status\n';
        const rows = MOCK_CALLS.map(c => `"${c.empresa}","${c.contato}","${c.data}","${c.duracao}","${c.produto || ''}","${c.estagio}",${c.objecoes},${c.iaAtiva},${c.score},"${c.status}"`).join('\n');
        const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url; link.download = 'historico-calls.csv'; link.click();
        URL.revokeObjectURL(url);
        toast('⬇️ CSV exportado com sucesso!', 'success');
    };

    return (
        <div className="p-8 max-w-[1400px] mx-auto w-full fade-in pb-20">
            <header className="flex justify-between items-end mb-8">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <Phone size={32} className="text-blue-500" />
                        <h1 className="text-3xl font-sora font-bold text-[var(--text-1)]">Histórico de Calls</h1>
                    </div>
                    <p className="text-[var(--text-2)] text-lg">Todas as suas sessões com o assistente de IA</p>
                </div>
                <div className="flex items-center gap-4">
                    <span className="bg-[var(--bg-panel)] text-[var(--text-2)] px-3 py-1.5 rounded-full text-sm font-medium border border-[var(--border)]">
                        {filteredCalls.length} calls
                    </span>
                    <Button variant="secondary" className="gap-2" onClick={handleExport}>
                        ⬇️ Exportar CSV
                    </Button>
                </div>
            </header>

            {/* FILTERS */}
            <div className="bg-[#131929] border border-[var(--border)] rounded-xl p-3 mb-4 sticky top-4 z-40 shadow-xl flex items-center gap-3">
                <div className="relative flex-grow">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input type="text" placeholder="Buscar por empresa ou contato..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded-lg pl-10 pr-4 py-2 text-sm text-[var(--text-1)] focus:outline-none focus:border-blue-500 transition-colors" />
                </div>
                <select value={dateFilter} onChange={e => { setDateFilter(e.target.value); setCurrentPage(1); }} className="bg-[var(--bg-base)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-1)] focus:outline-none focus:border-blue-500 cursor-pointer">
                    <option>Hoje</option><option>Últimos 7 dias</option><option>Últimos 30 dias</option><option>Este mês</option><option>Últimos 3 meses</option><option>Personalizado</option>
                </select>
                <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }} className="bg-[var(--bg-base)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-1)] focus:outline-none focus:border-blue-500 cursor-pointer">
                    <option>Todos os status</option><option>✅ Fechado</option><option>🔄 Follow-up</option><option>❌ Não avançou</option>
                </select>
                <select value={scoreFilter} onChange={e => { setScoreFilter(e.target.value); setCurrentPage(1); }} className="bg-[var(--bg-base)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-1)] focus:outline-none focus:border-blue-500 cursor-pointer">
                    <option>Qualquer score</option><option>⭐ Acima de 80</option><option>⭐ Entre 60-80</option><option>⭐ Abaixo de 60</option>
                </select>
                <select value={sortFilter} onChange={e => { setSortFilter(e.target.value); setCurrentPage(1); }} className="bg-[var(--bg-base)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-1)] focus:outline-none focus:border-blue-500 cursor-pointer">
                    <option>Mais recentes</option><option>Mais antigos</option><option>Maior score</option><option>Menor score</option><option>Mais longa</option>
                </select>
                {isFiltered && (
                    <button onClick={clearFilters} className="text-[var(--text-muted)] hover:text-white text-sm font-medium px-2 whitespace-nowrap transition-colors flex items-center gap-1">
                        <X size={14} /> Limpar filtros
                    </button>
                )}
            </div>

            <div className="text-[var(--text-muted)] text-sm mb-6 pl-2">
                Exibindo {paginatedCalls.length} de {filteredCalls.length} calls
            </div>

            {/* SUMMARY */}
            <div className="flex items-center gap-3 mb-8 flex-wrap">
                <div className="bg-[#131929] border border-[var(--border)] rounded-full px-4 py-2 text-sm font-medium text-[var(--text-2)] shadow-sm">
                    📊 Score médio: <span className="text-white font-bold ml-1">{filteredCalls.length ? Math.round(filteredCalls.reduce((s, c) => s + c.score, 0) / filteredCalls.length) : 0}/100</span>
                </div>
                <div className="bg-[#131929] border border-[var(--border)] rounded-full px-4 py-2 text-sm font-medium text-[var(--text-2)] shadow-sm">
                    ✅ Taxa de fechamento: <span className="text-white font-bold ml-1">{filteredCalls.length ? Math.round(filteredCalls.filter(c => c.status === 'Fechado').length / filteredCalls.length * 100) : 0}%</span>
                </div>
                <div className="bg-[#131929] border border-[var(--border)] rounded-full px-4 py-2 text-sm font-medium text-[var(--text-2)] shadow-sm">
                    ⏱️ Duração média: <span className="text-white font-bold ml-1">{filteredCalls.length ? Math.round(filteredCalls.reduce((s, c) => s + c.duracaoMin, 0) / filteredCalls.length) : 0} min</span>
                </div>
            </div>

            {/* CALLS LIST */}
            {paginatedCalls.length === 0 ? (
                <div className="bg-[#131929] border border-[var(--border)] rounded-2xl p-16 text-center">
                    <Phone size={48} className="text-[var(--text-muted)] mx-auto mb-4" />
                    <h3 className="text-lg font-sora font-bold text-[var(--text-1)] mb-2">Nenhuma call encontrada</h3>
                    <p className="text-sm text-[var(--text-2)]">Tente ajustar os filtros de busca.</p>
                </div>
            ) : (
                <div className="bg-[#131929] border border-[var(--border)] rounded-2xl overflow-hidden shadow-xl">
                    {paginatedCalls.map((call, index) => {
                        const isGreen = call.score >= 80;
                        const isAmber = call.score >= 60 && call.score < 80;
                        const ringColor = isGreen ? 'text-green-500' : isAmber ? 'text-amber-500' : 'text-red-500';
                        const ringStroke = isGreen ? '#22c55e' : isAmber ? '#f59e0b' : '#ef4444';

                        return (
                            <div key={call.id} onClick={() => navigate(`/calls/${call.id}`)}
                                className={`flex flex-col md:flex-row items-start md:items-center p-5 cursor-pointer group transition-all duration-300 hover:bg-[#1a2133] hover:shadow-[inset_4px_0_0_0_rgba(59,130,246,0.8)] ${index !== paginatedCalls.length - 1 ? 'border-b border-[var(--border)]' : ''}`}>
                                <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold text-white shadow-md ${getAvatarColor(call.empresa)}`}>
                                    {getInitials(call.empresa)}
                                </div>
                                <div className="ml-4 flex-grow min-w-[240px]">
                                    <h3 className="font-bold text-[15px] text-white leading-tight group-hover:text-blue-200 transition-colors">{call.empresa}</h3>
                                    <div className="text-[var(--text-muted)] text-sm mb-1">👤 {call.contato}</div>
                                    <div className="flex items-center gap-2 text-[var(--text-2)] text-xs font-medium">
                                        <span>📅 {call.data}</span><span>·</span><span>⏱️ {call.duracao}</span>
                                        {call.produto && <><span>·</span><span className="truncate max-w-[120px]">📦 {call.produto}</span></>}
                                    </div>
                                </div>
                                <div className="hidden lg:flex items-center gap-2 flex-grow min-w-[300px] justify-center ml-4">
                                    <Badge variant="gray" className="py-1 px-2 text-xs border-[var(--border)]">{call.estagio}</Badge>
                                    {call.objecoes > 0 && <Badge variant="amber" className="py-1 px-2 text-xs font-medium shadow-sm border-0">⚠️ {call.objecoes} objeç{call.objecoes > 1 ? 'ões' : 'ão'}</Badge>}
                                    {call.iaAtiva && <Badge variant="blue" className="py-1 px-2 text-[10px] font-bold tracking-wider uppercase border-blue-500/20 bg-blue-500/10 text-blue-400">🤖 IA ATIVA</Badge>}
                                </div>
                                <div className="hidden md:flex flex-col items-center justify-center px-8 border-l border-[var(--border)] min-w-[120px] ml-4">
                                    <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider mb-1">Score</span>
                                    <div className="relative w-12 h-12 flex items-center justify-center">
                                        <svg className="w-12 h-12 transform -rotate-90">
                                            <circle cx="24" cy="24" r="20" fill="transparent" stroke="var(--border)" strokeWidth="3" />
                                            <circle cx="24" cy="24" r="20" fill="transparent" stroke={ringStroke} strokeWidth="3" strokeDasharray={`${call.score * 1.25} 125`} className="transition-all duration-1000 ease-out" />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className={`font-mono font-bold text-lg leading-none ${ringColor}`}>{call.score}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 border-l border-[var(--border)] pl-8 min-w-[200px] justify-end">
                                    <Badge variant={call.status === 'Fechado' ? 'green' : call.status === 'Follow-up' ? 'amber' : 'red'} className="font-medium mr-2">
                                        {call.status === 'Fechado' && '✅ '}{call.status === 'Follow-up' && '🔄 '}{call.status === 'Não avançou' && '❌ '}{call.status}
                                    </Badge>
                                    <Button variant="secondary" size="sm" className="hidden sm:flex hover:bg-white hover:text-black hover:border-white whitespace-nowrap" onClick={(e) => { e.stopPropagation(); navigate(`/calls/${call.id}`); }}>
                                        Ver análise
                                    </Button>
                                    <div className="relative">
                                        <button className="p-2 text-[var(--text-muted)] hover:text-white rounded-lg hover:bg-[var(--bg-panel)] transition-colors" onClick={(e) => { e.stopPropagation(); setMenuOpen(menuOpen === call.id ? null : call.id); }}>
                                            <MoreHorizontal size={20} />
                                        </button>
                                        {menuOpen === call.id && (
                                            <div className="absolute right-0 top-10 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-2xl z-50 overflow-hidden min-w-[180px] fade-in">
                                                <button className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[var(--text-1)] hover:bg-[var(--bg-panel)] transition-colors" onClick={(e) => { e.stopPropagation(); navigate(`/calls/${call.id}`); setMenuOpen(null); }}>
                                                    <Eye size={16} className="text-blue-400" /> Ver análise
                                                </button>
                                                <button className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[var(--text-1)] hover:bg-[var(--bg-panel)] transition-colors" onClick={(e) => { e.stopPropagation(); toast('📋 Dados exportados!', 'success'); setMenuOpen(null); }}>
                                                    <FileText size={16} className="text-green-400" /> Exportar dados
                                                </button>
                                                <button className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 transition-colors" onClick={(e) => { e.stopPropagation(); toast('🗑️ Call removida', 'warning'); setMenuOpen(null); }}>
                                                    <Trash2 size={16} /> Excluir call
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* PAGINATION */}
            <div className="mt-8 flex items-center justify-center gap-2">
                <Button variant="secondary" className="gap-2 disabled:opacity-50 disabled:pointer-events-none" disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>
                    <ChevronLeft size={16} /> Anterior
                </Button>
                <div className="flex items-center gap-1 mx-4">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                        <button key={page} onClick={() => setCurrentPage(page)}
                            className={`w-10 h-10 rounded-full font-bold flex items-center justify-center transition-colors ${page === currentPage ? 'bg-blue-500 text-white' : 'bg-transparent hover:bg-[var(--bg-panel)] text-[var(--text-1)]'}`}>
                            {page}
                        </button>
                    ))}
                </div>
                <Button variant="secondary" className="gap-2 disabled:opacity-50 disabled:pointer-events-none" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>
                    Próxima <ChevronRight size={16} />
                </Button>
            </div>
        </div>
    );
}
