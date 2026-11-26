import type {
    Admin,
    Lead,
    Stats
} from '../types/admin.types';

const API_URL = `${import.meta.env.BASE_URL}api`;

export class ApiError extends Error {
    constructor(
        message: string,
        public status: number
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

async function request<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {

    const headers = new Headers(options.headers);

    if (options.body) {
        headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
        credentials: 'same-origin',
        cache: 'no-store'
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new ApiError(
            data && data.error
                ? data.error
                : 'Não foi possível concluir a solicitação.',
            response.status
        );
    }

    if (!data) {
        throw new Error('Resposta inválida do servidor.');
    }

    return data as T;
}

export function login(email: string, password: string) {
    return request<{
        success: boolean;
        admin: Admin;
    }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
            email,
            password
        })
    });
}

export function logout() {
    return request<{
        success: boolean;
        message: string;
    }>('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({})
    });
}

export function getMe() {
    return request<{
        success: boolean;
        admin: Admin;
    }>('/auth/me');
}

export function getLeads() {
    return request<{
        success: boolean;
        total: number;
        leads: Lead[];
    }>('/admin/leads');
}

export function getStats() {
    return request<{
        success: boolean;
        stats: Stats;
    }>('/admin/stats');
}