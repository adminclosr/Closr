import React from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
    return (
        <div className="flex h-screen w-full bg-[#0B0F1A] text-white">
            <div className="w-full flex flex-col justify-center items-center p-8 relative">
                <Card className="w-full max-w-md bg-[#0E1420] p-8 border-[#1E2A3A]">
                    <div className="flex mb-6">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                            <span className="font-sora font-bold text-lg text-white">AI</span>
                        </div>
                    </div>

                    <h2 className="text-2xl font-sora font-bold mb-2">Recuperar senha</h2>
                    <p className="text-[#94A3B8] text-sm mb-8 leading-relaxed">
                        Digite o email associado à sua conta e enviaremos um link com instruções para redefinir sua senha.
                    </p>

                    <form className="flex flex-col gap-5">
                        <div>
                            <label className="block text-sm font-medium text-[#94A3B8] mb-1.5">Email</label>
                            <input
                                type="email"
                                placeholder="seu@email.com"
                                className="w-full bg-[#131929] border border-[#1E2A3A] rounded-xl px-4 py-3 text-white placeholder-[#4B5563] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                            />
                        </div>

                        <Button type="button" variant="primary" size="lg" className="w-full mt-2" onClick={() => alert('Email de recuperação enviado (mock)')}>
                            Enviar link de recuperação
                        </Button>
                    </form>

                    <p className="text-center mt-6 text-[#94A3B8] text-sm">
                        Lembrou a senha? <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium">Voltar para o login</Link>
                    </p>
                </Card>
            </div>
        </div>
    );
}
