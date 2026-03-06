import React from 'react';

export default function AuthLayout({ children }) {
    return (
        <div className="flex min-h-screen w-full bg-[#0B0F19] text-white font-sora">
            {/* LADO ESQUERDO: Branding (Hidden on Mobile) */}
            <div className="hidden lg:flex flex-col justify-between w-[45%] lg:w-[50%] p-12 bg-[#06090F] border-r border-[#151D2C] relative overflow-hidden">
                {/* Subtle gradient background effect */}
                <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
                    <div className="absolute -top-[20%] -left-[20%] w-[140%] h-[140%] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/10 via-transparent to-transparent opacity-60" />
                </div>

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-16">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0066FF] to-blue-700 flex items-center justify-center shadow-[0_0_20px_rgba(0,102,255,0.4)]">
                            <span className="font-sora font-bold text-white text-sm">AI</span>
                        </div>
                        <span className="font-sora font-extrabold text-xl tracking-wide">CLOSR</span>
                    </div>

                    <div className="max-w-xl">
                        <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.15] mb-6 text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-white/70">
                            Feche mais.<br />
                            Treine mais.<br />
                            <span className="text-[#0066FF]">Cresça mais.</span>
                        </h1>
                        <p className="text-[#8B9BB4] text-lg font-light leading-relaxed max-w-[420px]">
                            O assistente de IA que acompanha cada reunião do seu time comercial.
                        </p>
                    </div>
                </div>

                {/* Testimonial Fake Card */}
                <div className="relative z-10 w-full max-w-[460px] mt-12 bg-[#0A0E17]/80 backdrop-blur-md rounded-2xl p-6 border border-[#1E293B]">
                    <svg className="absolute -top-3 -left-2 w-8 h-8 text-[#0066FF]" fill="currentColor" viewBox="0 0 32 32">
                        <path d="M9.352 4C4.456 7.456 1 13.12 1 19.36c0 5.088 3.072 8.064 6.624 8.064 3.36 0 5.856-2.688 5.856-5.856 0-3.168-2.208-5.472-5.088-5.472-.576 0-1.344.096-1.536.192.48-3.264 3.552-7.104 6.624-9.024L9.352 4zm16.512 0c-4.8 3.456-8.256 9.12-8.256 15.36 0 5.088 3.072 8.064 6.624 8.064 3.264 0 5.856-2.688 5.856-5.856 0-3.168-2.304-5.472-5.184-5.472-.576 0-1.248.096-1.44.192.48-3.264 3.456-7.104 6.528-9.024L25.864 4z" />
                    </svg>
                    <p className="text-[#D1D5DB] text-[15px] leading-relaxed relative pl-4 mb-6">
                        "Durante minhas calls de fechamento, a IA literalmente soprava no meu ouvido como contornar as objeções do cliente em tempo real. Nossa taxa de conversão dobrou no primeiro mês usando o CLOSR."
                    </p>
                    <div className="flex items-center gap-4">
                        <img src="https://i.pravatar.cc/150?u=closer23" alt="Ricardo Gomes" className="w-10 h-10 rounded-full border border-[#334155] grayscale hover:grayscale-0 transition-all" />
                        <div>
                            <h4 className="text-white font-semibold text-sm">Ricardo Gomes</h4>
                            <p className="text-[#64748B] text-xs">Head de Vendas, TechCorp</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* LADO DIREITO: Clerk Form */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
                {/* Mobile Header (Only visible when Left side is hidden) */}
                <div className="lg:hidden flex items-center justify-center gap-2 mb-10 w-full">
                    <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-[#0066FF] to-blue-700 flex items-center justify-center shadow-[0_0_20px_rgba(0,102,255,0.4)]">
                        <span className="font-sora font-bold text-white text-[10px]">AI</span>
                    </div>
                    <span className="font-sora font-extrabold text-lg tracking-wide">CLOSR</span>
                </div>

                <div className="w-full max-w-[420px] 2xl:max-w-[460px]">
                    {children}
                </div>

                <div className="absolute bottom-6 text-[#475569] text-xs font-medium flex items-center gap-2">
                    <span className="text-sm">🔒</span> Autenticação segura via Clerk
                </div>
            </div>
        </div>
    );
}
