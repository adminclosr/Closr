import React, { useState } from 'react';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import { BarChart2, Download } from 'lucide-react';
import ReportsIndividual from './ReportsIndividual';
import ReportsAdmin from './ReportsAdmin';

const PERIODS = [
    { key: '7d', label: '7 dias' },
    { key: '30d', label: '30 dias' },
    { key: '3m', label: '3 meses' },
    { key: '12m', label: '12 meses' },
];

export default function Reports() {
    const [period, setPeriod] = useState('30d');
    // Demo toggle — in production, role comes from Supabase users.role
    const [demoRole, setDemoRole] = useState('individual');

    const isAdmin = demoRole === 'admin';

    return (
        <div className="p-8 w-full max-w-[1400px] mx-auto">
            {/* HEADER */}
            <header className="mb-8">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                                <BarChart2 size={22} className="text-blue-400" />
                            </div>
                            <h1 className="text-3xl font-sora font-bold text-[var(--text-1)]">Relatórios</h1>
                        </div>
                        <p className="text-[var(--text-2)] ml-[52px]">
                            {isAdmin ? 'Desempenho da equipe — SLSECHO Workspace' : 'Sua evolução como vendedor'}
                        </p>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                        {/* Demo Role Toggle */}
                        <div className="flex bg-[var(--bg-card)] rounded-xl border border-[var(--border)] overflow-hidden">
                            {['individual', 'admin'].map(r => (
                                <button
                                    key={r}
                                    onClick={() => setDemoRole(r)}
                                    className={`px-3 py-2 text-xs font-semibold transition-all ${demoRole === r ? 'bg-purple-500 text-white' : 'text-[var(--text-2)] hover:text-white'}`}
                                >
                                    {r === 'individual' ? '👤 Individual' : '👥 Admin'}
                                </button>
                            ))}
                        </div>

                        {/* Period Selector */}
                        <div className="flex bg-[var(--bg-card)] rounded-xl border border-[var(--border)] overflow-hidden">
                            {PERIODS.map(p => (
                                <button
                                    key={p.key}
                                    onClick={() => setPeriod(p.key)}
                                    className={`px-4 py-2 text-xs font-semibold transition-all ${period === p.key ? 'bg-blue-500 text-white' : 'text-[var(--text-2)] hover:text-white'}`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>

                        <Button variant="secondary" className="gap-2 text-sm">
                            <Download size={16} />
                            Exportar PDF
                        </Button>
                    </div>
                </div>
            </header>

            {/* CONTENT */}
            {isAdmin ? <ReportsAdmin period={period} /> : <ReportsIndividual period={period} />}
        </div>
    );
}
