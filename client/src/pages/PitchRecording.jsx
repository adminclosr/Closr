import React, { useState, useRef, useEffect } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { ArrowLeft, Mic, Square, Play, RotateCcw, Clock, BarChart2, Volume2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PitchRecording() {
    const navigate = useNavigate();
    const [state, setState] = useState('idle'); // idle, recording, recorded
    const [timer, setTimer] = useState(0);
    const [waveform, setWaveform] = useState(Array(40).fill(0));
    const intervalRef = useRef(null);
    const waveIntervalRef = useRef(null);

    useEffect(() => {
        return () => {
            clearInterval(intervalRef.current);
            clearInterval(waveIntervalRef.current);
        };
    }, []);

    const startRecording = () => {
        setState('recording');
        setTimer(0);
        intervalRef.current = setInterval(() => setTimer(t => t + 1), 1000);
        waveIntervalRef.current = setInterval(() => {
            setWaveform(prev => prev.map(() => Math.random() * 100));
        }, 150);
    };

    const stopRecording = () => {
        setState('recorded');
        clearInterval(intervalRef.current);
        clearInterval(waveIntervalRef.current);
        // Freeze waveform
        setWaveform(prev => prev.map(() => Math.random() * 60 + 10));
    };

    const resetRecording = () => {
        setState('idle');
        setTimer(0);
        clearInterval(intervalRef.current);
        clearInterval(waveIntervalRef.current);
        setWaveform(Array(40).fill(0));
    };

    const formatTime = (s) => {
        const m = Math.floor(s / 60).toString().padStart(2, '0');
        const sec = (s % 60).toString().padStart(2, '0');
        return `${m}:${sec}`;
    };

    // Mock analysis results
    const analysis = {
        clarity: 82,
        rapport: 75,
        valueProposition: 88,
        pace: 'Adequado',
        fillerWords: 3,
        duration: timer,
    };

    return (
        <div className="p-8 max-w-4xl mx-auto w-full fade-in pb-8">
            {/* HEADER */}
            <header className="mb-8">
                <button onClick={() => navigate('/training')} className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 font-medium mb-4 transition-colors">
                    <ArrowLeft size={16} /> Voltar ao Treinamento
                </button>
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-sora font-bold text-[var(--text-1)] mb-2">Estruturação de Valor</h1>
                        <p className="text-[var(--text-2)]">Pratique os primeiros 2 minutos da sua apresentação. A IA vai analisar rapport, tom e clareza.</p>
                    </div>
                    {state !== 'idle' && (
                        <div className="flex items-center gap-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-full px-4 py-2">
                            <Clock size={16} className="text-[var(--text-muted)]" />
                            <span className="font-mono font-bold text-white">{formatTime(timer)}</span>
                            {state === 'recording' && (
                                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                            )}
                        </div>
                    )}
                </div>
            </header>

            {/* RECORDING AREA */}
            <Card className="mb-8 flex flex-col items-center py-16 bg-gradient-to-b from-[var(--bg-card)] to-[var(--bg-base)] border-[var(--border-accent)] relative overflow-hidden">
                {/* Waveform Visualization */}
                <div className="flex items-center gap-[3px] h-24 mb-8">
                    {waveform.map((h, i) => (
                        <div
                            key={i}
                            className={`w-[5px] rounded-full transition-all duration-150 ${state === 'recording'
                                ? 'bg-gradient-to-t from-blue-500 to-blue-400'
                                : state === 'recorded'
                                    ? 'bg-gradient-to-t from-green-500/60 to-green-400/60'
                                    : 'bg-[var(--border)]'
                                }`}
                            style={{ height: `${state === 'idle' ? 15 : Math.max(8, h)}%` }}
                        />
                    ))}
                </div>

                {/* Controls */}
                <div className="flex items-center gap-6">
                    {state === 'idle' && (
                        <button
                            onClick={startRecording}
                            className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(239,68,68,0.5)] hover:scale-105 transition-transform cursor-pointer"
                        >
                            <Mic size={32} className="text-white" />
                        </button>
                    )}
                    {state === 'recording' && (
                        <button
                            onClick={stopRecording}
                            className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(239,68,68,0.5)] hover:scale-105 transition-transform cursor-pointer animate-pulse"
                        >
                            <Square size={28} className="text-white" fill="white" />
                        </button>
                    )}
                    {state === 'recorded' && (
                        <>
                            <Button variant="secondary" className="gap-2" onClick={resetRecording}>
                                <RotateCcw size={16} /> Gravar novamente
                            </Button>
                            <button
                                className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center shadow-[0_0_25px_rgba(34,197,94,0.4)] hover:scale-105 transition-transform cursor-pointer"
                            >
                                <Play size={28} className="text-white ml-1" fill="white" />
                            </button>
                        </>
                    )}
                </div>

                <p className="text-[var(--text-2)] text-sm mt-6">
                    {state === 'idle' && 'Pressione o botão para iniciar a gravação'}
                    {state === 'recording' && 'Gravando... Fale seu pitch de apresentação'}
                    {state === 'recorded' && 'Gravação concluída! Veja a análise abaixo.'}
                </p>
            </Card>

            {/* ANALYSIS RESULTS - only shown after recording */}
            {state === 'recorded' && (
                <div className="space-y-6 fade-in">
                    <h2 className="text-xl font-sora font-bold flex items-center gap-2">
                        <BarChart2 className="text-blue-500" size={24} /> Análise do Pitch
                    </h2>

                    <div className="grid grid-cols-3 gap-4">
                        <Card className="p-4 border-green-500/20">
                            <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-bold mb-2">Clareza</div>
                            <div className="text-3xl font-sora font-bold text-green-400 mb-2">{analysis.clarity}%</div>
                            <div className="w-full h-1.5 bg-[var(--border)] rounded-full">
                                <div className="h-full bg-green-500 rounded-full" style={{ width: `${analysis.clarity}%` }} />
                            </div>
                        </Card>
                        <Card className="p-4 border-blue-500/20">
                            <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-bold mb-2">Rapport</div>
                            <div className="text-3xl font-sora font-bold text-blue-400 mb-2">{analysis.rapport}%</div>
                            <div className="w-full h-1.5 bg-[var(--border)] rounded-full">
                                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${analysis.rapport}%` }} />
                            </div>
                        </Card>
                        <Card className="p-4 border-purple-500/20">
                            <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-bold mb-2">Proposta de Valor</div>
                            <div className="text-3xl font-sora font-bold text-purple-400 mb-2">{analysis.valueProposition}%</div>
                            <div className="w-full h-1.5 bg-[var(--border)] rounded-full">
                                <div className="h-full bg-purple-500 rounded-full" style={{ width: `${analysis.valueProposition}%` }} />
                            </div>
                        </Card>
                    </div>

                    <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
                        <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-4">💡 Dicas de Melhoria</h4>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-3 text-sm text-[var(--text-1)]">
                                <span className="text-amber-500 shrink-0 mt-0.5 font-bold">⚠️</span>
                                Tente reduzir o uso de palavras de preenchimento ("tipo", "né", "assim"). Detectamos {analysis.fillerWords} ocorrências.
                            </li>
                            <li className="flex items-start gap-3 text-sm text-[var(--text-1)]">
                                <span className="text-amber-500 shrink-0 mt-0.5 font-bold">⚠️</span>
                                Mencione o problema do cliente antes de apresentar a solução para criar mais rapport.
                            </li>
                            <li className="flex items-start gap-3 text-sm text-[var(--text-1)]">
                                <span className="text-amber-500 shrink-0 mt-0.5 font-bold">⚠️</span>
                                Boa clareza na proposta de valor! Tente ser mais específico com números e métricas.
                            </li>
                        </ul>
                    </Card>
                </div>
            )}
        </div>
    );
}
