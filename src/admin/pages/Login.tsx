import { useState } from 'react';
import type { FormEvent } from 'react';

import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ShieldCheck,
    ArrowRight,
    Loader2
} from 'lucide-react';

import logo from '../../assets/logoIntegrado.png';

import { login } from '../services/adminApi';
import type { Admin } from '../types/admin.types';

interface LoginProps {
    onLogin: (admin: Admin) => void;
}

export default function Login({ onLogin }: LoginProps) {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError('');
        setLoading(true);

        try {
            const response = await login(
                email.trim(),
                password
            );

            setPassword('');
            onLogin(response.admin);

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Não foi possível realizar o login.'
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="min-h-screen grid lg:grid-cols-2 bg-white">

            <section className="hidden lg:flex flex-col justify-between bg-integrado-deep p-16 text-white relative overflow-hidden">

                <div className="absolute w-96 h-96 rounded-full bg-integrado-vibrant/30 blur-3xl -right-32 -top-32" />

                <div className="relative">
                    <h2 className="text-3xl font-bold">
                        Integrado
                    </h2>

                    <p className="text-white/60 tracking-widest text-sm mt-2">
                        PÓS-GRADUAÇÃO
                    </p>
                </div>

                <div className="relative max-w-lg">

                    <span className="text-sm uppercase tracking-widest text-white/60">
                        Portal administrativo
                    </span>

                    <h1 className="text-5xl font-bold leading-tight mt-6">
                        Gestão de oportunidades.
                    </h1>

                    <p className="mt-6 text-lg text-white/70 leading-relaxed">
                        Conectando pessoas, conhecimento
                        e novas possibilidades.
                    </p>

                </div>

                <p className="relative text-sm text-white/50">
                    Centro Universitário Integrado © 2026
                </p>

            </section>

            <section className="flex items-center justify-center p-6 sm:p-12">

                <div className="w-full max-w-md">

                    <img
                        src={logo}
                        alt="Centro Universitário Integrado"
                        className="h-12 w-auto mb-12"
                    />

                    <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-purple-50 text-integrado-primary mb-6">
                        <ShieldCheck size={28} />
                    </div>

                    <h2 className="text-3xl font-bold text-integrado-deep">
                        Bem-vindo!
                    </h2>

                    <p className="text-gray-500 mt-3">
                        Acesse sua conta administrativa.
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        className="mt-9 space-y-6"
                    >

                        <div>

                            <label
                                htmlFor="admin-email"
                                className="text-sm font-semibold text-gray-700"
                            >
                                E-mail institucional
                            </label>

                            <div className="relative mt-2">

                                <Mail
                                    size={19}
                                    className="absolute left-4 top-4 text-gray-400"
                                />

                                <input
                                    id="admin-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="nome@grupointegrado.br"
                                    autoComplete="username"
                                    required
                                    maxLength={254}
                                    className="w-full rounded-xl border border-gray-200 py-4 pl-12 pr-4 outline-none focus:border-integrado-primary focus:ring-2 focus:ring-purple-100"
                                />

                            </div>

                        </div>

                        <div>

                            <label
                                htmlFor="admin-password"
                                className="text-sm font-semibold text-gray-700"
                            >
                                Senha
                            </label>

                            <div className="relative mt-2">

                                <LockKeyhole
                                    size={19}
                                    className="absolute left-4 top-4 text-gray-400"
                                />

                                <input
                                    id="admin-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Digite sua senha"
                                    autoComplete="current-password"
                                    required
                                    maxLength={128}
                                    className="w-full rounded-xl border border-gray-200 py-4 pl-12 pr-12 outline-none focus:border-integrado-primary focus:ring-2 focus:ring-purple-100"
                                />

                                <button
                                    type="button"
                                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-4 text-gray-400"
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>

                            </div>

                        </div>

                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg bg-red-50 border border-red-100 p-4 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-3 rounded-xl bg-integrado-primary py-4 font-bold text-white hover:opacity-90 transition disabled:opacity-60"
                        >

                            {loading ? (
                                <>
                                    <Loader2
                                        size={20}
                                        className="animate-spin"
                                    />
                                    Autenticando...
                                </>
                            ) : (
                                <>
                                    Entrar no painel
                                    <ArrowRight size={19} />
                                </>
                            )}

                        </button>

                    </form>

                    <p className="mt-8 text-center text-xs text-gray-400">
                        Acesso restrito a administradores autorizados.
                    </p>

                </div>

            </section>

        </main>
    );
}