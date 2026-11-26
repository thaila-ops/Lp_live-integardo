export interface Admin {
    id: number;
    nome: string;
    email: string;
}

export type LeadStatus =
    | 'Novo'
    | 'Em atendimento'
    | 'Convertido'
    | 'Finalizado';

export interface Lead {
    id: number;
    nome: string;
    email: string;
    whatsapp: string;
    graduacao: string;
    curso_slug: string;
    status: LeadStatus;
    created_at: string;
    updated_at: string;
}

export interface Stats {
    total: number;
    novos: number;
    em_atendimento: number;
    convertidos: number;
    finalizados: number;
}