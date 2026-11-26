import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from 'recharts';

import type {
    Stats,
    Lead
} from '../types/admin.types';

interface LeadsChartProps {
    stats: Stats | null;
    leads: Lead[];
}

export default function LeadsChart({
    stats,
    leads
}: LeadsChartProps) {

    const distribution = [
        {
            name: 'Novos',
            value: stats ? stats.novos : 0,
            color: '#7541ad'
        },
        {
            name: 'Em atendimento',
            value: stats ? stats.em_atendimento : 0,
            color: '#eab308'
        },
        {
            name: 'Convertidos',
            value: stats ? stats.convertidos : 0,
            color: '#10b981'
        },
        {
            name: 'Finalizados',
            value: stats ? stats.finalizados : 0,
            color: '#9ca3af'
        }
    ];

    const dates: Record<string, number> = {};

    leads.forEach((lead) => {
        const date = new Date(
            lead.created_at.replace(' ', 'T') + 'Z'
        );

        if (Number.isNaN(date.getTime())) return;

        const day = new Intl.DateTimeFormat('sv-SE', {
            timeZone: 'America/Sao_Paulo',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(date);

        dates[day] = (dates[day] || 0) + 1;
    });

    const dailyData = Object.entries(dates)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-30)
        .map(([date, total]) => ({
            date: date.split('-').reverse().join('/'),
            inscritos: total
        }));

    return (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

            <article className="min-w-0 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <h3 className="text-lg font-bold text-integrado-deep">
                    Distribuição dos leads
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                    Acompanhamento por status
                </p>

                {stats && stats.total > 0 ? (

                    <div className="relative h-64">

                        <ResponsiveContainer width="100%" height="100%">

                            <PieChart>

                                <Pie
                                    data={distribution}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={65}
                                    outerRadius={90}
                                    stroke="none"
                                    paddingAngle={2}
                                >

                                    {distribution.map((entry) => (
                                        <Cell
                                            key={entry.name}
                                            fill={entry.color}
                                        />
                                    ))}

                                </Pie>

                                <Tooltip />

                            </PieChart>

                        </ResponsiveContainer>

                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

                            <strong className="text-3xl text-integrado-deep">
                                {stats.total}
                            </strong>

                            <span className="text-xs text-gray-400">
                                Inscritos
                            </span>

                        </div>

                    </div>

                ) : (

                    <div className="flex h-64 items-center justify-center text-sm text-gray-400">
                        Nenhum dado disponível.
                    </div>

                )}

                <div className="space-y-3">

                    {distribution.map((item) => (

                        <div
                            key={item.name}
                            className="flex items-center gap-3 text-sm"
                        >

                            <span
                                className="h-3 w-3 rounded-full"
                                style={{ backgroundColor: item.color }}
                            />

                            <span className="flex-1 text-gray-600">
                                {item.name}
                            </span>

                            <strong className="text-integrado-deep">
                                {stats ? item.value : '—'}
                            </strong>

                        </div>

                    ))}

                </div>

            </article>

            <article className="min-w-0 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <h3 className="text-lg font-bold text-integrado-deep">
                    Evolução das inscrições
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                    Últimas 30 datas com registros
                </p>

                <div className="mt-8 h-80">

                    {dailyData.length > 0 ? (

                        <ResponsiveContainer width="100%" height="100%">

                            <BarChart data={dailyData}>

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                    stroke="#eeeeee"
                                />

                                <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 10 }}
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                    width={35}
                                />

                                <Tooltip />

                                <Bar
                                    dataKey="inscritos"
                                    name="Inscritos"
                                    fill="#7541ad"
                                    radius={[6, 6, 0, 0]}
                                    maxBarSize={45}
                                />

                            </BarChart>

                        </ResponsiveContainer>

                    ) : (

                        <div className="flex h-full items-center justify-center text-sm text-gray-400">
                            Nenhuma inscrição registrada.
                        </div>

                    )}

                </div>

            </article>

        </div>
    );
}