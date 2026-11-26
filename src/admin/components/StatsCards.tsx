import {
    Users,
    UserPlus,
    MessageCircle,
    CheckCircle,
    Archive,
    TrendingUp
} from 'lucide-react';

import type { Stats } from '../types/admin.types';

interface StatsCardsProps {
    stats: Stats | null;
}

export default function StatsCards({
    stats
}: StatsCardsProps) {

    const conversionRate =
        stats && stats.total > 0
            ? (stats.convertidos / stats.total) * 100
            : 0;

    const cards = [
        {
            label: 'Total de inscritos',
            value: stats ? stats.total : '—',
            icon: Users,
            color: 'text-purple-700 bg-purple-50',
            description: 'Inscrições registradas'
        },
        {
            label: 'Novos leads',
            value: stats ? stats.novos : '—',
            icon: UserPlus,
            color: 'text-blue-600 bg-blue-50',
            description: 'Aguardando atendimento'
        },
        {
            label: 'Em atendimento',
            value: stats ? stats.em_atendimento : '—',
            icon: MessageCircle,
            color: 'text-amber-600 bg-amber-50',
            description: 'Contatos em andamento'
        },
        {
            label: 'Convertidos',
            value: stats ? stats.convertidos : '—',
            icon: CheckCircle,
            color: 'text-emerald-600 bg-emerald-50',
            description: 'Conversões registradas'
        },
        {
            label: 'Finalizados',
            value: stats ? stats.finalizados : '—',
            icon: Archive,
            color: 'text-gray-600 bg-gray-100',
            description: 'Atendimentos encerrados'
        },
        {
            label: 'Taxa de conversão',
            value: stats
                ? `${conversionRate.toFixed(1).replace('.', ',')}%`
                : '—',
            icon: TrendingUp,
            color: 'text-violet-700 bg-violet-50',
            description: 'Convertidos sobre inscritos'
        }
    ];

    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

            {cards.map((card) => (

                <article
                    key={card.label}
                    className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md"
                >

                    <div className="flex items-center justify-between">

                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}>

                            <card.icon size={23} />

                        </div>

                    </div>

                    <p className="mt-5 text-sm font-medium text-gray-500">
                        {card.label}
                    </p>

                    <strong className="mt-2 block text-3xl font-bold text-integrado-deep">
                        {card.value}
                    </strong>

                    <p className="mt-3 text-xs text-gray-400">
                        {card.description}
                    </p>

                </article>

            ))}

        </div>
    );
}
