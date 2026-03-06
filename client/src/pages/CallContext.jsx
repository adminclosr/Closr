import React, { useState } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { PhoneCall, Building2, Target, ShieldAlert, User, ChevronRight, Check, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/common/Toast';

const DEFAULT_STATE = {
    empresa: '',
    contato: '',
    estagio: 'Apresentação / Demo',
    objetivo: '',
    produto: 'Sales Trainer AI',
    preco: 'R$ 499/mês por usuário',
    diferenciais: ['Tempo real', 'Transcrição Pt-BR', 'Análise Pós-call', 'Integração CRM'],
    objecoes: { caro: true, momento: false, pensar: true, gestor: false, solucao: false },
    estilo: 'Consultivo',
};

export default function CallContext() {
    const navigate = useNavigate();
    const toast = useToast();

    const [empresa, setEmpresa] = useState(DEFAULT_STATE.empresa);
    const [contato, setContato] = useState(DEFAULT_STATE.contato);
    const [estagio, setEstagio] = useState(DEFAULT_STATE.estagio);
    const [objetivo, setObjetivo] = useState(DEFAULT_STATE.objetivo);
    const [produto, setProduto] = useState(DEFAULT_STATE.produto);
    const [preco, setPreco] = useState(DEFAULT_STATE.preco);
    const [diferenciais, setDiferenciais] = useState(DEFAULT_STATE.diferenciais);
    const [newDiferencial, setNewDiferencial] = useState('');
    const [showDifInput, setShowDifInput] = useState(false);
    const [objecoes, setObjecoes] = useState(DEFAULT_STATE.objecoes);
    const [estilo, setEstilo] = useState(DEFAULT_STATE.estilo);

    const handleAddDiferencial = () => {
        if (newDiferencial.trim()) {
            setDiferenciais(prev => [...prev, newDiferencial.trim()]);
            setNewDiferencial('');
            setShowDifInput(false);
        }
    };

    const handleRemoveDiferencial = (idx) => {
        setDiferenciais(prev => prev.filter((_, i) => i !== idx));
    };

    const handleUsePrevious = () => {
        setEmpresa(DEFAULT_STATE.empresa);
        setContato(DEFAULT_STATE.contato);
        setEstagio(DEFAULT_STATE.estagio);
        setObjetivo(DEFAULT_STATE.objetivo);
        setProduto(DEFAULT_STATE.produto);
        setPreco(DEFAULT_STATE.preco);
        setDiferenciais([...DEFAULT_STATE.diferenciais]);
        setObjecoes({ ...DEFAULT_STATE.objecoes });
        setEstilo(DEFAULT_STATE.estilo);
        toast('↩ Configuração restaurada!', 'info');
    };

    return (
        <div className="p-8 max-w-4xl mx-auto w-full fade-in pb-32">
            <header className="mb-10">
                <h1 className="text-3xl font-sora font-bold text-[var(--text-1)] mb-2">Configurar Contexto da Call</h1>
                <p className="text-[var(--text-2)] text-lg">A IA usará essas informações para personalizar as sugestões em tempo real.</p>
            </header>

            <div className="space-y-8">
                {/* 1. CALL ATUAL */}
                <Card className="border-[var(--border)]">
                    <h2 className="text-xl font-sora font-bold mb-6 flex items-center gap-2"><PhoneCall className="text-blue-500" /> 1. Call Atual</h2>
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-[var(--text-2)] mb-2">Nome da empresa ou lead</label>
                            <input type="text" placeholder="Ex: Empresa ABC Ltda" value={empresa} onChange={(e) => setEmpresa(e.target.value)} className="w-[100%] bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[var(--text-2)] mb-2">Nome do contato</label>
                            <input type="text" placeholder="Ex: João Silva" value={contato} onChange={(e) => setContato(e.target.value)} className="w-[100%] bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-[var(--text-2)] mb-2">Estágio do funil</label>
                            <select value={estagio} onChange={(e) => setEstagio(e.target.value)} className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 appearance-none cursor-pointer">
                                <option>Prospecção</option>
                                <option>Qualificação</option>
                                <option>Apresentação / Demo</option>
                                <option>Negociação</option>
                                <option>Fechamento</option>
                            </select>
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-[var(--text-2)] mb-2">Objetivo desta call</label>
                            <textarea rows="2" placeholder="Ex: Demonstrar a plataforma e validar que resolve a principal dor de perda de leads." value={objetivo} onChange={(e) => setObjetivo(e.target.value)} className="w-[100%] bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"></textarea>
                        </div>
                    </div>
                </Card>

                {/* 2. PRODUTO */}
                <Card className="border-[var(--border)]">
                    <h2 className="text-xl font-sora font-bold mb-6 flex items-center gap-2"><Building2 className="text-purple-500" /> 2. Produto ou Serviço</h2>
                    <div className="grid grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-[var(--text-2)] mb-2">Nome do produto</label>
                            <input type="text" value={produto} onChange={(e) => setProduto(e.target.value)} className="w-[100%] bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[var(--text-2)] mb-2">Preço base ou ticket médio</label>
                            <input type="text" value={preco} onChange={(e) => setPreco(e.target.value)} className="w-[100%] bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[var(--text-2)] mb-2">Principais diferenciais (Tags)</label>
                        <div className="flex flex-wrap gap-2">
                            {diferenciais.map((tag, idx) => (
                                <div key={idx} className="bg-purple-500/20 text-purple-400 border border-purple-500/30 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer flex items-center gap-1.5 group">
                                    <Check size={14} /> {tag}
                                    <button onClick={() => handleRemoveDiferencial(idx)} className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-purple-300 hover:text-red-400">
                                        <X size={12} />
                                    </button>
                                </div>
                            ))}
                            {showDifInput ? (
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        placeholder="Novo diferencial..."
                                        value={newDiferencial}
                                        onChange={(e) => setNewDiferencial(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddDiferencial()}
                                        autoFocus
                                        className="bg-[var(--bg-base)] border border-purple-500/50 rounded-lg px-3 py-1.5 text-sm text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-purple-500 w-48"
                                    />
                                    <button onClick={handleAddDiferencial} className="text-purple-400 hover:text-purple-300"><Check size={16} /></button>
                                    <button onClick={() => { setShowDifInput(false); setNewDiferencial(''); }} className="text-[var(--text-muted)] hover:text-white"><X size={16} /></button>
                                </div>
                            ) : (
                                <div className="border border-dashed border-[var(--text-muted)] text-[var(--text-2)] px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer hover:bg-[var(--bg-panel)] flex items-center gap-1" onClick={() => setShowDifInput(true)}>
                                    + Adicionar diferencial
                                </div>
                            )}
                        </div>
                    </div>
                </Card>

                {/* 3. OBJEÇÕES */}
                <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
                    <h2 className="text-xl font-sora font-bold mb-6 flex items-center gap-2 text-amber-500"><ShieldAlert className="text-amber-500" /> 3. Objeções Frequentes Esperadas</h2>
                    <p className="text-sm text-[var(--text-2)] mb-4">A IA ficará mais atenta a estas objeções e preparará contornos baseados nelas.</p>

                    <div className="grid grid-cols-2 gap-4">
                        {[
                            { key: 'caro', label: '💰 Está muito caro' },
                            { key: 'momento', label: '⏰ Não é o momento certo' },
                            { key: 'pensar', label: '🤔 Vou pensar e te retorno' },
                            { key: 'gestor', label: '👥 Preciso consultar meu gestor' },
                        ].map(item => (
                            <label key={item.key} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer border transition-colors ${objecoes[item.key] ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-[var(--bg-base)] border-[var(--border)] text-[var(--text-2)]'}`} onClick={() => setObjecoes({ ...objecoes, [item.key]: !objecoes[item.key] })}>
                                <div className={`w-5 h-5 rounded drop-shadow flex items-center justify-center ${objecoes[item.key] ? 'bg-amber-500 text-black' : 'border border-[var(--text-muted)]'}`}>
                                    {objecoes[item.key] && <Check size={14} className="font-bold stroke-[3px]" />}
                                </div>
                                <span className="font-medium text-sm">{item.label}</span>
                            </label>
                        ))}
                    </div>
                </Card>

                {/* 4. ESTILO */}
                <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-transparent">
                    <h2 className="text-xl font-sora font-bold mb-6 flex items-center gap-2 text-blue-400"><Target className="text-blue-500" /> 4. Estilo para esta call</h2>
                    <div className="grid grid-cols-4 gap-4">
                        {['🤝 Consultivo', '🎯 Direto', '🔥 Challenger', '💙 Empático'].map((e, idx) => (
                            <div
                                key={idx}
                                className={`py-6 px-4 rounded-xl border flex flex-col items-center justify-center cursor-pointer transition-all ${estilo === e.split(' ')[1] ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_20px_rgba(59,130,246,0.3)] transform scale-105' : 'bg-[var(--bg-base)] border-[var(--border)] text-[var(--text-2)] hover:border-[var(--text-muted)] hover:bg-[var(--bg-panel)]'
                                    }`}
                                onClick={() => setEstilo(e.split(' ')[1])}
                            >
                                <span className="text-3xl mb-3">{e.split(' ')[0]}</span>
                                <span className="font-bold text-sm tracking-wide">{e.split(' ')[1]}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* FOOTER ACTIONS */}
            <div className="fixed bottom-0 left-[56px] right-0 p-6 bg-[#080C14] border-t border-[var(--border)] flex justify-between items-center z-40 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
                <Button variant="ghost" className="gap-2 text-[var(--text-2)]" onClick={handleUsePrevious}>
                    ↩ Usar configuração anterior
                </Button>
                <Button size="lg" className="gap-2 px-8 bg-gradient-to-r from-green-500 to-green-600 border-green-400/30 hover:shadow-[0_0_25px_rgba(34,197,94,0.4)] shadow-[0_0_15px_rgba(34,197,94,0.2)]" onClick={() => { toast('✅ Contexto salvo! Iniciando call...', 'success'); setTimeout(() => navigate('/call'), 500); }}>
                    <PhoneCall size={20} fill="currentColor" /> Salvar e Iniciar Call
                </Button>
            </div>
        </div>
    );
}
