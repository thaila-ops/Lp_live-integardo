import {
    useState,
    useEffect,
    useCallback
} from 'react';

import {
    Loader2,
    AlertCircle
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import AdminHeader from '../components/AdminHeader';
import StatsCards from '../components/StatsCards';
import LeadsChart from '../components/LeadsChart';
import LeadsTable from '../components/LeadsTable';

import type {
    AdminSection
} from '../components/Sidebar';

import type {
    Admin,
    Lead,
    Stats
} from '../types/admin.types';

import {
    getLeads,
    getStats,
    logout,
    ApiError
} from '../services/adminApi';

interface DashboardProps {
    admin: Admin;
    onLogout: () => void;
}

export default function Dashboard({
    admin,
    onLogout
}: DashboardProps) {

    const [section, setSection] =
        useState<AdminSection>('overview');

    const [stats, setStats] =
        useState<Stats | null>(null);

    const [leads, setLeads] =
        useState<Lead[]>([]);

    const [loading, setLoading] = useState(true);
    const [leaving, setLeaving] = useState(false);
    const [error, setError] = useState('');

    const loadDashboard = useCallback(async () => {

        setLoading(true);
        setError('');

        try {

            const [statsResponse, leadsResponse] =
                await Promise.all([
                    getStats(),
                    getLeads()
                ]);

            setStats(statsResponse.stats);
            setLeads(leadsResponse.leads);

        } catch (err) {

            if (
                err instanceof ApiError &&
                err.status === 401
            ) {
                setStats(null);
                setLeads([]);
                onLogout();
                return;
            }

            setError(
                'Não foi possível atualizar os dados do painel.'
            );

        } finally {

            setLoading(false);

        }

    }, [onLogout]);

    useEffect(() => {

        void loadDashboard();

    }, [loadDashboard]);

    async function handleLogout() {

        setLeaving(true);
        setError('');

        try {

            await logout();

            setStats(null);
            setLeads([]);

            onLogout();

        } catch (err) {

            if (
                err instanceof ApiError &&
                err.status === 401
            ) {

                setStats(null);
                setLeads([]);

                onLogout();
                return;
            }

            setError(
                'Não foi possível encerrar a sessão.'
            );

        } finally {

            setLeaving(false);

        }
    }

    return (
        <div className="flex min-h-screen bg-[#f7f7fb]">

            <Sidebar
                activeSection={section}
                onNavigate={setSection}
                onLogout={handleLogout}
                leaving={leaving}
            />

            <div className="min-w-0 flex-1">

                <AdminHeader
                    admin={admin}
                    title={
                        section === 'overview'
                            ? 'Visão geral'
                            : 'Gerenciamento de inscritos'
                    }
                    onRefresh={loadDashboard}
                    loading={loading}
                />

                <main className="mx-auto max-w-[1600px] space-y-8 p-5 pb-24 sm:p-8">

                    {error && (

                        <div
                            role="alert"
                            className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
                        >

                            <AlertCircle size={20} />

                            {error}

                        </div>

                    )}

                    {loading && (

                        <div
                            role="status"
                            className="flex items-center gap-3 text-sm text-integrado-primary"
                        >

                            <Loader2
                                size={20}
                                className="animate-spin"
                            />

                            Atualizando informações...

                        </div>

                    )}

                    {section === 'overview' && (

                        <>

                            <section>

                                <p className="text-xs font-semibold uppercase tracking-widest text-integrado-primary">
                                    Portal administrativo
                                </p>

                                <h2 className="mt-2 text-3xl font-bold text-integrado-deep">
                                    Olá, {admin.nome}!
                                </h2>

                                <p className="mt-2 text-sm text-gray-500">
                                    Acompanhe o desempenho da captação de leads da pós-graduação.
                                </p>

                            </section>

                            <StatsCards stats={stats} />

                            <LeadsChart
                                stats={stats}
                                leads={leads}
                            />

                            <LeadsTable leads={leads} />

                        </>

                    )}

                    {section === 'leads' && (

                        <>

                            <section>

                                <h2 className="text-3xl font-bold text-integrado-deep">
                                    Base de inscritos
                                </h2>

                                <p className="mt-2 text-sm text-gray-500">
                                    Consulte e acompanhe os contatos captados pelas landing pages.
                                </p>

                            </section>

                            <LeadsTable leads={leads} />

                        </>

                    )}

                </main>

            </div>

        </div>
    );
}