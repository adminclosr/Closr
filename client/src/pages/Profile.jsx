import React, { useState } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { UserCircle, Mic2, Cpu, CheckCircle2 } from 'lucide-react';
import { useToast } from '../components/common/Toast';

const DEFAULTS = {
    nome: 'Ricardo Silva',
    cargo: 'Account Executive',
    empresa: 'XYZ Corp',
    segmento: 'Software (SaaS)',
    formality: 'Neutro',
    rhythm: 3,
    approach: 'Apresentativa',
    energy: 'Animado',
};

export default function Profile() {
    const toast = useToast();
    const [nome, setNome] = useState(DEFAULTS.nome);
    const [cargo, setCargo] = useState(DEFAULTS.cargo);
    const [empresa, setEmpresa] = useState(DEFAULTS.empresa);
    const [segmento, setSegmento] = useState(DEFAULTS.segmento);
    const [formality, setFormality] = useState(DEFAULTS.formality);
    const [rhythm, setRhythm] = useState(DEFAULTS.rhythm);
    const [approach, setApproach] = useState(DEFAULTS.approach);
    const [energy, setEnergy] = useState(DEFAULTS.energy);

    const handleSave = () => {
        toast('✅ Perfil salvo com sucesso!', 'success');
    };

    const handleRestore = () => {
        setNome(DEFAULTS.nome);
        setCargo(DEFAULTS.cargo);
        setEmpresa(DEFAULTS.empresa);
        setSegmento(DEFAULTS.segmento);
        setFormality(DEFAULTS.formality);
        setRhythm(DEFAULTS.rhythm);
        setApproach(DEFAULTS.approach);
        setEnergy(DEFAULTS.energy);
        toast('↩ Perfil restaurado aos padrões', 'info');
    };

    return (
        <div className="p-8 max-w-5xl mx-auto w-full fade-in pb-32">
            <header className="mb-10">
                <h1 className="text-3xl font-sora font-bold text-[var(--text-1)] mb-2">Seu Perfil de Vendas</h1>
                <p className="text-[var(--text-2)] text-lg">Personalize como a IA percebe seu estilo e adapta as sugestões para bater com sua voz.</p>
            </header>

            <div className="grid grid-cols-12 gap-8">
                <div className="col-span-12 lg:col-span-7 space-y-8">
                    <Card className="border-[var(--border)]">
                        <h2 className="text-xl font-sora font-bold mb-6 flex items-center gap-2"><UserCircle className="text-blue-500" /> Sobre você</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-[var(--text-2)] mb-2">Nome</label>
                                <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} className="w-[100%] bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[var(--text-2)] mb-2">Cargo</label>
                                <input type="text" value={cargo} onChange={(e) => setCargo(e.target.value)} className="w-[100%] bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[var(--text-2)] mb-2">Empresa</label>
                                <input type="text" value={empresa} onChange={(e) => setEmpresa(e.target.value)} className="w-[100%] bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[var(--text-2)] mb-2">Segmento</label>
                                <select value={segmento} onChange={(e) => setSegmento(e.target.value)} className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500">
                                    <option>Software (SaaS)</option>
                                    <option>Serviços B2B</option>
                                    <option>Financeiro</option>
                                </select>
                            </div>
                        </div>
                    </Card>

                    <Card className="border-[var(--border)]">
                        <h2 className="text-xl font-sora font-bold mb-6 flex items-center gap-2"><Mic2 className="text-green-500" /> Seu jeito de falar</h2>

                        <div className="mb-8">
                            <label className="block text-sm font-bold text-[var(--text-1)] mb-3">Nível de Formalidade</label>
                            <div className="grid grid-cols-2 gap-3">
                                {['👔 Formal', '🤝 Neutro', '😊 Descontraído', '🔬 Técnico'].map(f => {
                                    const label = f.split(' ')[1];
                                    return (
                                        <div key={label} onClick={() => setFormality(label)}
                                            className={`p-3 rounded-xl border text-sm font-medium cursor-pointer transition-all flex items-center gap-2 ${formality === label ? 'bg-blue-600 border-blue-400 text-white shadow-md' : 'bg-[var(--bg-base)] border-[var(--border)] text-[var(--text-2)] hover:border-[var(--text-muted)]'}`}>
                                            <span>{f.split(' ')[0]}</span> {label}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="mb-8">
                            <label className="block text-sm font-bold text-[var(--text-1)] mb-3">Ritmo (Velocidade)</label>
                            <div className="flex items-center gap-4">
                                <span className="text-sm font-medium text-[var(--text-2)]">🐢 Calmo</span>
                                <input type="range" min="1" max="5" value={rhythm} onChange={e => setRhythm(Number(e.target.value))} className="flex-1 w-full h-2 bg-[var(--bg-panel)] rounded-lg appearance-none cursor-pointer accent-blue-500" />
                                <span className="text-sm font-medium text-[var(--text-2)]">⚡ Direto</span>
                            </div>
                        </div>

                        <div className="mb-8">
                            <label className="block text-sm font-bold text-[var(--text-1)] mb-3">Abordagem Principal</label>
                            <div className="space-y-3">
                                {['🔍 Consultiva (faz muitas perguntas)', '📊 Apresentativa (foca em mostrar a solução)', '🔥 Challenger (desafia o cliente e ensina)'].map(a => {
                                    const label = a.split(' ')[1];
                                    return (
                                        <div key={label} onClick={() => setApproach(label)}
                                            className={`p-4 rounded-xl border text-sm cursor-pointer transition-all ${approach === label ? 'bg-blue-500/10 border-blue-500 text-blue-100 flex items-center gap-3' : 'bg-[var(--bg-base)] border-[var(--border)] text-[var(--text-2)] hover:bg-[var(--bg-panel)] flex items-center gap-3'}`}>
                                            {approach === label ? <CheckCircle2 size={18} className="text-blue-500 shrink-0" /> : <div className="w-[18px] h-[18px] rounded-full border border-[var(--text-muted)] shrink-0"></div>}
                                            <span className="font-medium">{a}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-[var(--text-1)] mb-3">Energia</label>
                            <div className="flex gap-3">
                                {['😌 Tranquilo', '😄 Animado', '🔥 Alta energia'].map(e => {
                                    const parts = e.split(' ');
                                    const label = parts.slice(1).join(' ');
                                    return (
                                        <span key={label} onClick={() => setEnergy(label)}
                                            className={`px-4 py-2 rounded-full text-sm font-bold cursor-pointer border transition-colors ${energy === label ? 'bg-amber-500/20 text-amber-500 border-amber-500/50' : 'bg-[var(--bg-base)] text-[var(--text-2)] border-[var(--border)] hover:bg-[var(--bg-panel)]'}`}>
                                            {e}
                                        </span>
                                    )
                                })}
                            </div>
                        </div>
                    </Card>
                </div>

                <div className="col-span-12 lg:col-span-5">
                    <div className="sticky top-8">
                        <Card className="border-purple-500/30 bg-gradient-to-br from-[#0B0F1A] to-purple-900/10 shadow-[0_0_30px_rgba(168,85,247,0.1)]">
                            <h2 className="text-lg font-sora font-bold mb-6 flex items-center gap-2"><Cpu className="text-purple-400" /> Como a IA vai te ver</h2>

                            <div className="p-4 bg-[var(--bg-base)] border border-[var(--border)] rounded-xl mb-6 shadow-inner">
                                <p className="text-sm text-[var(--text-1)] leading-relaxed italic">
                                    "Você é um profissional <span className="text-blue-400 font-bold">{formality.toLowerCase()}</span>, com um ritmo de fala <span className="text-blue-400 font-bold">{rhythm > 3 ? 'acelerado' : rhythm < 3 ? 'pausado' : 'equilibrado'}</span>.
                                    Sua abordagem primária é <span className="text-blue-400 font-bold">{approach.toLowerCase()}</span> e você mantém uma energia <span className="text-blue-400 font-bold">{energy.toLowerCase()}</span> durante a call.
                                    As sugestões devem ser gírias ou jargão excessivo e ir direto ao ponto de acordo com seu estilo."
                                </p>
                            </div>

                            <h3 className="text-xs font-bold text-[var(--text-2)] uppercase tracking-widest mb-4">Exemplos gerados para o seu perfil:</h3>
                            <div className="space-y-3">
                                <div className="bg-purple-500/10 border border-purple-500/20 p-3 rounded-lg text-sm text-purple-100 flex gap-2">
                                    <span className="font-mono text-purple-400 opacity-50">1</span>
                                    "Concordo com esse ponto de vista, mas vamos analisar os números de conversão do último tri..."
                                </div>
                                <div className="bg-purple-500/10 border border-purple-500/20 p-3 rounded-lg text-sm text-purple-100 flex gap-2">
                                    <span className="font-mono text-purple-400 opacity-50">2</span>
                                    "Acredito que o diferencial da nossa plataforma se alinha diretamente a essa dor."
                                </div>
                                <div className="bg-purple-500/10 border border-purple-500/20 p-3 rounded-lg text-sm text-purple-100 flex gap-2">
                                    <span className="font-mono text-purple-400 opacity-50">3</span>
                                    "Como vocês estão lidando com a perda de leads sem automação atualmente?"
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>

            <div className="fixed bottom-0 left-[56px] right-0 p-6 bg-[#080C14] border-t border-[var(--border)] flex justify-between items-center z-40 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
                <Button variant="ghost" className="text-[var(--text-2)]" onClick={handleRestore}>
                    ↩ Restaurar padrões
                </Button>
                <Button size="lg" className="px-8 bg-green-500 hover:bg-green-600 text-white font-bold gap-2 rounded-xl shadow-[0_0_15px_rgba(34,197,94,0.3)]" onClick={handleSave}>
                    ✅ Salvar Perfil
                </Button>
            </div>
        </div>
    );
}
