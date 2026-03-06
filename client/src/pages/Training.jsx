import React from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { Play, Mic } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Training() {
    const navigate = useNavigate();

    return (
        <div className="p-8 max-w-5xl mx-auto w-full">
            <header className="mb-10">
                <h1 className="text-3xl font-sora font-bold text-[var(--text-1)] mb-2 tracking-tight">Ambiente de Simulação</h1>
                <p className="text-[var(--text-2)]">Treine pitches e contorno de objeções num ambiente seguro.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Cena de Treino - Vendas Hard */}
                <Card className="relative overflow-hidden group p-6 border-[var(--border)] hover:border-blue-500/30 transition-colors">
                    <Badge variant="blue" className="absolute top-6 left-6 z-10">SIMULAÇÃO DE CONFLITO</Badge>

                    <div className="absolute top-6 right-6 opacity-10 group-hover:opacity-20 transition-opacity text-[var(--text-1)]">
                        <svg width="120" height="60" viewBox="0 0 120 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="0" y="10" width="28" height="40" rx="6" fill="currentColor" />
                            <path d="M40 30L80 30" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
                            <circle cx="60" cy="30" r="8" fill="var(--bg-card)" stroke="currentColor" strokeWidth="2" />
                            <path d="M57 28L63 28M57 32L63 32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                            <rect x="92" y="10" width="28" height="40" rx="6" stroke="currentColor" strokeWidth="2" fill="none" />
                            <path d="M6 22H22M6 30H18M6 38H14" stroke="var(--bg-card)" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    </div>

                    <div className="mt-20">
                        <h3 className="text-xl font-sora font-bold text-[var(--text-1)] mb-2">Batalha de Objeções</h3>
                        <p className="text-sm text-[var(--text-2)] mb-8">
                            A IA fará o papel de um prospect extremamente cético com foco em preço. O objetivo é fechar a call sem oferecer desconto.
                        </p>
                        <Button className="gap-2 w-full sm:w-auto" onClick={() => navigate('/training/objections')}>
                            <Play size={16} fill="currentColor" />
                            Iniciar Treino
                        </Button>
                    </div>
                </Card>

                {/* Cena de Treino - Pitch */}
                <Card className="relative overflow-hidden group p-6 border-[var(--border)] hover:border-blue-500/30 transition-colors">
                    <Badge variant="blue" className="absolute top-6 left-6 z-10">PITCH DE ABERTURA</Badge>

                    <div className="absolute top-6 right-6 opacity-10 group-hover:opacity-20 transition-opacity text-[var(--text-1)]">
                        <svg width="120" height="60" viewBox="0 0 120 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="92" y="10" width="28" height="40" rx="6" fill="currentColor" />
                            <path d="M40 30L80 30" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
                            <circle cx="60" cy="30" r="8" fill="var(--bg-card)" stroke="currentColor" strokeWidth="2" />
                            <path d="M57 30L63 30" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                            <rect x="0" y="10" width="28" height="40" rx="6" stroke="currentColor" strokeWidth="2" fill="none" />
                            <path d="M98 22H114M98 30H110M98 38H106" stroke="var(--bg-card)" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    </div>

                    <div className="mt-20">
                        <h3 className="text-xl font-sora font-bold text-[var(--text-1)] mb-2">Estruturação de Valor</h3>
                        <p className="text-sm text-[var(--text-2)] mb-8">
                            Pratique os primeiros 2 minutos da sua apresentação. A IA vai medir seu rapport, tom de voz e clareza da proposta de valor.
                        </p>
                        <Button className="gap-2 w-full sm:w-auto" onClick={() => navigate('/training/pitch')}>
                            <Mic size={16} />
                            Gravar Pitch
                        </Button>
                    </div>
                </Card>

            </div>
        </div>
    );
}
