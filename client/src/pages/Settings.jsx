import React, { useState } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { Settings as SettingsIcon, Key, Calendar, Bell, Cpu, Link, Zap, HelpCircle } from 'lucide-react';
import { useToast } from '../components/common/Toast';

export default function Settings() {
    const toast = useToast();
    const [model, setModel] = useState('flash');
    const [apiKey, setApiKey] = useState('***************************');
    const [isConnected, setIsConnected] = useState(true);
    const [notifyBefore, setNotifyBefore] = useState(true);
    const [autoTranscribe, setAutoTranscribe] = useState(false);
    const [autoSuggestions, setAutoSuggestions] = useState(true);

    const handleSaveKey = () => {
        toast('🔑 Chave API salva com sucesso!', 'success');
    };

    const handleDisconnect = () => {
        setIsConnected(false);
        toast('Google Agenda desconectada', 'info');
    };

    const handleConnect = () => {
        setIsConnected(true);
        toast('✅ Google Agenda conectada com sucesso!', 'success');
    };

    return (
        <div className="p-8 max-w-4xl mx-auto w-full fade-in pb-20">
            <header className="mb-10">
                <h1 className="text-3xl font-sora font-bold text-[var(--text-1)] mb-2 flex items-center gap-3">
                    <SettingsIcon className="text-blue-500" size={32} /> Configurações
                </h1>
                <p className="text-[var(--text-2)] text-lg">Gerencie suas integrações, preferências e inteligência artificial.</p>
            </header>

            <div className="space-y-6">
                {/* IA */}
                <Card className="border-[var(--border)] relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                    <h2 className="text-xl font-sora font-bold mb-6 flex items-center gap-2"><Cpu className="text-purple-400" /> 1. Modelo de IA</h2>

                    <div className="space-y-3 mb-8">
                        <label className={`flex items-start gap-4 p-4 rounded-xl cursor-pointer border transition-colors ${model === 'flash' ? 'bg-blue-500/10 border-blue-500/50' : 'bg-[var(--bg-base)] border-[var(--border)] hover:bg-[var(--bg-panel)]'}`}
                            onClick={() => setModel('flash')}>
                            <div className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${model === 'flash' ? 'border-blue-500' : 'border-[var(--text-muted)]'}`}>
                                {model === 'flash' && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>}
                            </div>
                            <div>
                                <div className="font-bold text-[var(--text-1)] flex items-center gap-2">
                                    <Zap size={16} className="text-amber-400" /> Gemini 2.5 Flash
                                    {model === 'flash' && <span className="text-[10px] bg-blue-500 text-white px-2 py-0.5 rounded uppercase tracking-wider">Recomendado</span>}
                                </div>
                                <div className="text-sm text-[var(--text-2)] mt-1">Rápido, ideal para tempo real e latência mínima durante as calls.</div>
                            </div>
                        </label>

                        <label className={`flex items-start gap-4 p-4 rounded-xl cursor-pointer border transition-colors ${model === 'pro' ? 'bg-blue-500/10 border-blue-500/50' : 'bg-[var(--bg-base)] border-[var(--border)] hover:bg-[var(--bg-panel)]'}`}
                            onClick={() => setModel('pro')}>
                            <div className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${model === 'pro' ? 'border-blue-500' : 'border-[var(--text-muted)]'}`}>
                                {model === 'pro' && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>}
                            </div>
                            <div>
                                <div className="font-bold text-[var(--text-1)] flex items-center gap-2">🧠 Gemini 2.5 Pro</div>
                                <div className="text-sm text-[var(--text-2)] mt-1">Mais preciso em raciocínios complexos, levemente mais lento. Recomendado para análise pós-call.</div>
                            </div>
                        </label>

                        <label className={`flex items-start gap-4 p-4 rounded-xl cursor-pointer border transition-colors ${model === 'flash20' ? 'bg-blue-500/10 border-blue-500/50' : 'bg-[var(--bg-base)] border-[var(--border)] hover:bg-[var(--bg-panel)]'}`}
                            onClick={() => setModel('flash20')}>
                            <div className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${model === 'flash20' ? 'border-blue-500' : 'border-[var(--text-muted)]'}`}>
                                {model === 'flash20' && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>}
                            </div>
                            <div>
                                <div className="font-bold text-[var(--text-1)] flex items-center gap-2">💰 Gemini 2.0 Flash</div>
                                <div className="text-sm text-[var(--text-2)] mt-1">Mais econômico para operações de alta escala com resultados aceitáveis.</div>
                            </div>
                        </label>
                    </div>

                    <h2 className="text-xl font-sora font-bold mb-4 flex items-center gap-2"><Key className="text-amber-500" /> 2. API Key do Gemini</h2>
                    <div className="flex gap-4 items-center">
                        <input
                            type="password"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            className="flex-1 bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 font-mono tracking-widest"
                        />
                        <Button onClick={handleSaveKey}>Salvar Chave</Button>
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-sm text-green-400 font-medium">
                        ✅ Conectado — Status OK
                    </div>
                </Card>

                {/* GOOGLE AGENDA */}
                <Card className="border-[var(--border)]">
                    <h2 className="text-xl font-sora font-bold mb-6 flex items-center gap-2"><Calendar className="text-blue-500" /> 3. Google Agenda</h2>

                    {isConnected ? (
                        <div className="flex items-center justify-between p-4 bg-green-500/5 border border-green-500/20 rounded-xl">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                                    <span className="text-xl">📅</span>
                                </div>
                                <div>
                                    <div className="font-bold text-[var(--text-1)] flex items-center gap-2">✅ Conectado como ricardo.silva@gmail.com</div>
                                    <div className="text-sm text-[var(--text-2)] mt-0.5">Acesso somente leitura aos seus eventos.</div>
                                </div>
                            </div>
                            <Button variant="secondary" className="text-red-400 border-red-500/30 hover:bg-red-500/10 hover:border-red-500/50" onClick={handleDisconnect}>Desconectar</Button>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between p-4 bg-[var(--bg-base)] border border-[var(--border)] rounded-xl">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                    </svg>
                                </div>
                                <div>
                                    <div className="font-bold text-[var(--text-1)]">Vincular Conta Google</div>
                                    <div className="text-sm text-[var(--text-2)] mt-0.5">Sincronize automicamente suas calls.</div>
                                </div>
                            </div>
                            <Button className="bg-white text-gray-900 shadow-sm border border-gray-200" onClick={handleConnect}>Conectar com Google</Button>
                        </div>
                    )}
                </Card>

                {/* PREFERÊNCIAS */}
                <Card className="border-[var(--border)]">
                    <h2 className="text-xl font-sora font-bold mb-6 flex items-center gap-2"><Bell className="text-green-500" /> 4. Preferências</h2>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-[var(--bg-base)] border border-[var(--border)] rounded-xl">
                            <div>
                                <div className="font-medium">Notificar 15 min antes de cada call</div>
                                <div className="text-sm text-[var(--text-muted)]">Receba um alerta visual e sonoro para se preparar.</div>
                            </div>
                            <div className="relative inline-flex items-center cursor-pointer" onClick={() => setNotifyBefore(!notifyBefore)}>
                                <div className={`w-11 h-6 rounded-full transition-colors duration-200 ${notifyBefore ? 'bg-blue-500' : 'bg-[var(--border)]'}`}>
                                    <div className={`absolute top-[2px] h-5 w-5 bg-white border-gray-300 border rounded-full transition-transform duration-200 ${notifyBefore ? 'translate-x-[22px]' : 'translate-x-[2px]'}`}></div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-[var(--bg-base)] border border-[var(--border)] rounded-xl">
                            <div>
                                <div className="font-medium">Iniciar transcrição automaticamente</div>
                                <div className="text-sm text-[var(--text-muted)]">Ao clicar em Iniciar Call, a gravação já começa.</div>
                            </div>
                            <div className="relative inline-flex items-center cursor-pointer" onClick={() => setAutoTranscribe(!autoTranscribe)}>
                                <div className={`w-11 h-6 rounded-full transition-colors duration-200 ${autoTranscribe ? 'bg-blue-500' : 'bg-[var(--border)]'}`}>
                                    <div className={`absolute top-[2px] h-5 w-5 bg-white border-gray-300 border rounded-full transition-transform duration-200 ${autoTranscribe ? 'translate-x-[22px]' : 'translate-x-[2px]'}`}></div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-[var(--bg-base)] border border-[var(--border)] rounded-xl">
                            <div>
                                <div className="font-medium">Exibir sugestões de fala automaticamente</div>
                                <div className="text-sm text-[var(--text-muted)]">A IA pop-up sugestões sem precisar de clique no momento de objeção.</div>
                            </div>
                            <div className="relative inline-flex items-center cursor-pointer" onClick={() => setAutoSuggestions(!autoSuggestions)}>
                                <div className={`w-11 h-6 rounded-full transition-colors duration-200 ${autoSuggestions ? 'bg-blue-500' : 'bg-[var(--border)]'}`}>
                                    <div className={`absolute top-[2px] h-5 w-5 bg-white border-gray-300 border rounded-full transition-transform duration-200 ${autoSuggestions ? 'translate-x-[22px]' : 'translate-x-[2px]'}`}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
