import {
    RefreshCw,
    CalendarDays,
    ShieldCheck
} from 'lucide-react';

import type { Admin } from '../types/admin.types';

interface AdminHeaderProps {
    admin: Admin;
    title: string;
    onRefresh: () => void;
    loading: boolean;
}

export default function AdminHeader({
    admin,
    title,
    onRefresh,
    loading
}: AdminHeaderProps) {

    const today = new Intl.DateTimeFormat('pt-BR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    }).format(new Date());

    const initials = admin.nome
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((name) => name.charAt(0))
        .join('')
        .toUpperCase();

    return (
        <header className="border-b border-gray-100 bg-white px-5 py-5 sm:px-8">

            <div className="flex flex-wrap items-center justify-between gap-5">

                <div>

                    <h1 className="text-2xl font-bold text-integrado-deep">
                        {title}
                    </h1>

                    <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">

                        <CalendarDays size={15} />

                        {today}

                    </div>

                </div>

                <div className="flex items-center gap-4">

                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={loading}
                        aria-label="Atualizar indicadores"
                        className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 transition hover:border-integrado-primary hover:text-integrado-primary disabled:opacity-50"
                    >

                        <RefreshCw
                            size={17}
                            className={loading ? 'animate-spin' : ''}
                        />

                        <span className="hidden sm:inline">
                            Atualizar
                        </span>

                    </button>

                    <div className="hidden h-10 w-px bg-gray-200 sm:block" />

                    <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 font-bold text-integrado-primary">
                            {initials}
                        </div>

                        <div>

                            <p className="text-sm font-bold text-integrado-deep">
                                {admin.nome}
                            </p>

                            <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">

                                <ShieldCheck
                                    size={13}
                                    className="text-green-600"
                                />

                                Administrador

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </header>
    );
}