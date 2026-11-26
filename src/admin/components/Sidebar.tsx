import {
    LayoutDashboard,
    Users,
    GraduationCap,
    LogOut,
    Menu,
    X
} from 'lucide-react';

import { useState } from 'react';

import logo from '../../assets/PosIntegrado.png';

export type AdminSection = 'overview' | 'leads';

interface SidebarProps {
    activeSection: AdminSection;
    onNavigate: (section: AdminSection) => void;
    onLogout: () => void;
    leaving: boolean;
}

export default function Sidebar({
    activeSection,
    onNavigate,
    onLogout,
    leaving
}: SidebarProps) {

    const [mobileOpen, setMobileOpen] = useState(false);

    const items = [
        {
            id: 'overview' as const,
            label: 'Visão geral',
            icon: LayoutDashboard
        },
        {
            id: 'leads' as const,
            label: 'Inscritos',
            icon: Users
        }
    ];

    return (
        <>
            <button
                type="button"
                aria-label="Abrir menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}
                className="fixed bottom-5 left-5 z-40 rounded-xl bg-integrado-deep p-3 text-white shadow-lg lg:hidden"
            >
                <Menu size={24} />
            </button>

            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Fechar menu"
                    className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-integrado-deep text-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${
                    mobileOpen
                        ? 'translate-x-0'
                        : '-translate-x-full'
                }`}
            >

                <div className="border-b border-white/10 p-6">

                    <div className="flex items-center justify-between">

                        <img
                            src={logo}
                            alt="Pós-Graduação Integrado"
                            className="h-12 w-auto object-contain"
                        />

                        <button
                            type="button"
                            aria-label="Fechar menu"
                            onClick={() => setMobileOpen(false)}
                            className="lg:hidden"
                        >
                            <X size={22} />
                        </button>

                    </div>

                    <p className="mt-6 text-xs uppercase tracking-widest text-white/50">
                        Portal administrativo
                    </p>

                </div>

                <nav
                    aria-label="Menu administrativo"
                    className="flex-1 space-y-2 p-4"
                >

                    <p className="px-3 py-3 text-xs uppercase tracking-wider text-white/40">
                        Gerenciamento
                    </p>

                    {items.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            aria-current={
                                activeSection === item.id
                                    ? 'page'
                                    : undefined
                            }
                            onClick={() => {
                                onNavigate(item.id);
                                setMobileOpen(false);
                            }}
                            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                                activeSection === item.id
                                    ? 'bg-white/15 text-white'
                                    : 'text-white/60 hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            <item.icon size={20} />
                            {item.label}
                        </button>
                    ))}

                    <div className="mt-8 rounded-xl border border-white/10 p-4">

                        <GraduationCap
                            size={24}
                            className="text-integrado-lilac-intense"
                        />

                        <p className="mt-3 text-sm font-semibold">
                            Pós-Graduação
                        </p>

                        <p className="mt-2 text-xs leading-relaxed text-white/50">
                            Central de captação e gestão de oportunidades.
                        </p>

                    </div>

                </nav>

                <div className="border-t border-white/10 p-4">

                    <button
                        type="button"
                        onClick={onLogout}
                        disabled={leaving}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
                    >
                        <LogOut size={20} />
                        {leaving ? 'Saindo...' : 'Encerrar sessão'}
                    </button>

                    <p className="mt-4 text-center text-xs text-white/30">
                        Integrado © 2026
                    </p>

                </div>

            </aside>
        </>
    );
}