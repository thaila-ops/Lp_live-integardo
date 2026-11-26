import {
    useState,
    useEffect,
    useCallback
} from 'react';

import {
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import { Loader2 } from 'lucide-react';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

import { getMe, ApiError } from './services/adminApi';
import type { Admin } from './types/admin.types';

export default function AdminApp() {

    const [admin, setAdmin] = useState<Admin | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {

        let active = true;

        getMe()
            .then((response) => {
                if (active) {
                    setAdmin(response.admin);
                }
            })
            .catch((err) => {
                if (!active) return;

                setAdmin(null);

                if (!(err instanceof ApiError && err.status === 401)) {
                    setError('Não foi possível verificar sua sessão.');
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };

    }, []);

    const handleLogout = useCallback(() => {
        setAdmin(null);
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center gap-3 text-integrado-primary">

                <Loader2 className="animate-spin" size={26} />

                Verificando sessão...

            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6">

                <p role="alert">{error}</p>

                <button
                    onClick={() => window.location.reload()}
                    className="rounded-lg bg-integrado-primary px-5 py-3 text-white"
                >
                    Tentar novamente
                </button>

            </div>
        );
    }

    return (
        <Routes>

            <Route
                path="/login"
                element={
                    admin
                        ? <Navigate to="/admin/dashboard" replace />
                        : <Login onLogin={setAdmin} />
                }
            />

            <Route
                path="/dashboard"
                element={
                    admin
                        ? (
                            <Dashboard
                                admin={admin}
                                onLogout={handleLogout}
                            />
                        )
                        : <Navigate to="/admin/login" replace />
                }
            />

            <Route
                path="*"
                element={
                    <Navigate
                        to={admin ? '/admin/dashboard' : '/admin/login'}
                        replace
                    />
                }
            />

        </Routes>
    );
}