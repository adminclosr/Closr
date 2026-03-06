import React from 'react';
import { Home, Calendar, Phone, BarChart2, GraduationCap, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { UserButton } from '@clerk/react';


const Sidebar = () => {
    const navItems = [
        { icon: Home, label: 'Dashboard', path: '/dashboard' },
        { icon: Calendar, label: 'Agenda', path: '/agenda', badge: 3 },
        { icon: Phone, label: 'Calls (histórico)', path: '/calls' },
        { icon: BarChart2, label: 'Relatórios', path: '/relatorios' },
        { icon: GraduationCap, label: 'Treinamento', path: '/training' },
        { icon: Settings, label: 'Configurações', path: '/settings' },
    ];

    return (
        <aside className="fixed left-0 top-0 h-screen w-[56px] bg-[#080C14] border-r border-[var(--border)] flex flex-col items-center py-4 z-50">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 mb-8 flex items-center justify-center">
                <span className="text-white font-sora font-bold text-xs">AI</span>
            </div>

            <nav className="flex-1 w-full flex flex-col gap-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `relative w-full h-12 flex items-center justify-center group transition-colors ${isActive ? 'text-blue-400' : 'text-[var(--text-2)] hover:text-[var(--text-1)]'
                            }`
                        }
                        title={item.label}
                    >
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-blue-500 rounded-r-md" />
                                )}
                                <item.icon size={20} className={isActive ? 'drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]' : ''} />
                                {item.badge && (
                                    <span className="absolute top-2 right-2 w-3.5 h-3.5 bg-red-500 rounded-full border border-[var(--bg-base)] text-[8px] font-bold flex items-center justify-center text-white">
                                        {item.badge}
                                    </span>
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="mt-auto pt-4 border-t border-[var(--border)] w-full flex justify-center pb-2">
                <UserButton afterSignOutUrl="/sign-in" />
            </div>
        </aside>
    );
};

export default Sidebar;
