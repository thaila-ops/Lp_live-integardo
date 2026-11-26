
import { useState } from 'react';

import {
    Search,
    MessageCircle,
    Users,
    ChevronLeft,
    ChevronRight,
    FileSpreadsheet,
    Contact,
    Copy,
    Loader2,
    CheckCircle,
    AlertCircle
} from 'lucide-react';

import type {
    Lead,
    LeadStatus
} from '../types/admin.types';

import { exportExcel } from '../utils/exportExcel';

import {
    exportContacts,
    copyPhoneNumbers
} from '../utils/exportContacts';

interface LeadsTableProps {
    leads: Lead[];
}

const statusStyles: Record<LeadStatus, string> = {
    'Novo': 'bg-purple-50 text-purple-700',
    'Em atendimento': 'bg-amber-50 text-amber-700',
    'Convertido': 'bg-green-50 text-green-700',
    'Finalizado': 'bg-gray-100 text-gray-600'
};

const courseNames: Record<string, string> = {
    'live-enfermagem-urgencia-2027':
        'Live Urgência e Emergência'
};

function formatDate(value: string) {
    const date = new Date(
        value.replace(' ', 'T') + 'Z'
    );

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        dateStyle: 'short',
        timeStyle: 'short'
    }).format(date);
}

function normalizeText(value: string) {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

export default function LeadsTable({
    leads
}: LeadsTableProps) {

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [course, setCourse] = useState('');
    const [page, setPage] = useState(1);

    const [selectedIds, setSelectedIds] =
        useState<number[]>([]);

    const [exporting, setExporting] =
        useState(false);

    const [message, setMessage] = useState<{
        type: 'success' | 'error';
        text: string;
    } | null>(null);

    const pageSize = 10;

    const courses = Array.from(
        new Set(leads.map((lead) => lead.curso_slug))
    );

    const filtered = leads.filter((lead) => {

        const query = normalizeText(search.trim());

        const searchable = normalizeText(
            `${lead.nome} ${lead.email} ${lead.whatsapp}`
        );

        const phoneQuery = search.replace(/\D/g, '');

        const matchesPhone =
            /^[\d\s()+-]+$/.test(search) &&
            phoneQuery.length > 0 &&
            lead.whatsapp.includes(phoneQuery);

        const matchesSearch =
            searchable.includes(query) || matchesPhone;

        const matchesStatus =
            !status || lead.status === status;

        const matchesCourse =
            !course || lead.curso_slug === course;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesCourse
        );
    });

    const totalPages = Math.max(
        1,
        Math.ceil(filtered.length / pageSize)
    );

    const currentPage = Math.min(page, totalPages);

    const visibleLeads = filtered.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const selectedLeads = filtered.filter(
        (lead) => selectedIds.includes(lead.id)
    );

    const allSelected =
        filtered.length > 0 &&
        filtered.every(
            (lead) => selectedIds.includes(lead.id)
        );

    const excelLeads =
        selectedLeads.length > 0
            ? selectedLeads
            : filtered;

    function resetSelection() {
        setSelectedIds([]);
        setMessage(null);
        setPage(1);
    }

    function clearFilters() {
        setSearch('');
        setStatus('');
        setCourse('');
        resetSelection();
    }

    function toggleLead(id: number) {
        setSelectedIds((previous) =>
            previous.includes(id)
                ? previous.filter((item) => item !== id)
                : [...previous, id]
        );

        setMessage(null);
    }

    function toggleAll() {
        setSelectedIds(
            allSelected
                ? []
                : filtered.map((lead) => lead.id)
        );

        setMessage(null);
    }

    async function handleExcel() {
        if (excelLeads.length === 0) return;

        setExporting(true);
        setMessage(null);

        try {
            await exportExcel(excelLeads);

            setMessage({
                type: 'success',
                text: `Arquivo Excel gerado com ${excelLeads.length} inscritos.`
            });

        } catch (error) {
           console.error('Falha na exportação Excel:', error);

            setMessage({
                type: 'error',
                text: 'Não foi possível gerar a planilha.'
            });

        } finally {
            setExporting(false);
        }
    }

    function handleContacts() {
        if (selectedLeads.length === 0) return;

        setMessage(null);

        try {
            exportContacts(selectedLeads);

            setMessage({
                type: 'success',
                text: 'Arquivo de contatos gerado com sucesso!'
            });

        } catch (error) {
            setMessage({
                type: 'error',
                text: error instanceof Error
                    ? error.message
                    : 'Não foi possível exportar os contatos.'
            });
        }
    }

    async function handleCopy() {
        if (selectedLeads.length === 0) return;

        setMessage(null);

        try {
            const count = await copyPhoneNumbers(
                selectedLeads
            );

            setMessage({
                type: 'success',
                text: `${count} números copiados com sucesso!`
            });

        } catch (error) {
            setMessage({
                type: 'error',
                text: 'Não foi possível copiar os números. Verifique a permissão do navegador.'
            });
        }
    }

    return (
        <article className="min-w-0 rounded-2xl border border-gray-100 bg-white shadow-sm">

            <div className="border-b border-gray-100 p-6">

                <div className="flex flex-wrap items-center justify-between gap-4">

                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-purple-50 p-3 text-integrado-primary">
                            <Users size={23} />
                        </div>

                        <div>
                            <h3 className="text-lg font-bold text-integrado-deep">
                                Gerenciamento de inscritos
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                {filtered.length} de {leads.length} registros
                            </p>
                        </div>

                    </div>

                    <div className="flex flex-wrap items-center gap-2">

                        <button
                            type="button"
                            onClick={handleExcel}
                            disabled={exporting || excelLeads.length === 0}
                            className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {exporting ? (
                                <Loader2
                                    size={18}
                                    className="animate-spin"
                                />
                            ) : (
                                <FileSpreadsheet size={18} />
                            )}

                            {exporting
                                ? 'Exportando...'
                                : 'Exportar Excel'}
                        </button>

                        <button
                            type="button"
                            onClick={handleContacts}
                            disabled={selectedLeads.length === 0 || exporting}
                            className="inline-flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <Contact size={18} />
                            Exportar WhatsApp
                        </button>

                        <button
                            type="button"
                            onClick={handleCopy}
                            disabled={selectedLeads.length === 0 || exporting}
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <Copy size={18} />
                            Copiar números
                        </button>

                    </div>

                </div>

                <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">

                    <div className="relative">

                        <Search
                            size={18}
                            className="absolute left-3 top-3.5 text-gray-400"
                        />

                        <input
                            type="search"
                            aria-label="Pesquisar inscritos"
                            placeholder="Pesquisar inscrito..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                resetSelection();
                            }}
                            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-purple-500"
                        />

                    </div>

                    <select
                        aria-label="Filtrar por status"
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            resetSelection();
                        }}
                        className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm text-gray-600"
                    >
                        <option value="">Todos os status</option>
                        <option value="Novo">Novo</option>
                        <option value="Em atendimento">
                            Em atendimento
                        </option>
                        <option value="Convertido">
                            Convertido
                        </option>
                        <option value="Finalizado">
                            Finalizado
                        </option>
                    </select>

                    <select
                        aria-label="Filtrar por curso"
                        value={course}
                        onChange={(e) => {
                            setCourse(e.target.value);
                            resetSelection();
                        }}
                        className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm text-gray-600"
                    >
                        <option value="">Todos os cursos</option>

                        {courses.map((item) => (
                            <option key={item} value={item}>
                                {courseNames[item] || item}
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        onClick={clearFilters}
                        className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
                    >
                        Limpar filtros
                    </button>

                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-purple-50 px-4 py-3">

                    <span className="text-sm font-medium text-integrado-primary">
                        {selectedLeads.length} inscritos selecionados
                    </span>

                    <span className="text-xs text-gray-600">
                        Excel: {excelLeads.length} registros para exportação
                    </span>

                    <div className="flex items-center gap-4">

                        <button
                            type="button"
                            onClick={toggleAll}
                            disabled={filtered.length === 0}
                            className="text-xs font-semibold text-integrado-primary hover:underline disabled:opacity-40"
                        >
                            {allSelected
                                ? 'Desmarcar todos'
                                : 'Selecionar todos os resultados'}
                        </button>

                        {selectedLeads.length > 0 && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedIds([]);
                                    setMessage(null);
                                }}
                                className="text-xs font-medium text-gray-500 hover:underline"
                            >
                                Limpar seleção
                            </button>
                        )}

                    </div>

                </div>

                {message && (
                    <div
                        role={message.type === 'error' ? 'alert' : 'status'}
                        className={`mt-4 flex items-center gap-2 rounded-xl p-3 text-sm ${
                            message.type === 'success'
                                ? 'bg-green-50 text-green-700'
                                : 'bg-red-50 text-red-700'
                        }`}
                    >
                        {message.type === 'success' ? (
                            <CheckCircle size={18} />
                        ) : (
                            <AlertCircle size={18} />
                        )}

                        {message.text}
                    </div>
                )}

            </div>

            <div className="overflow-x-auto">

                <table className="w-full min-w-[1100px] text-left text-sm">

                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">

                        <tr>

                            <th className="px-4 py-4">

                                <input
                                    type="checkbox"
                                    aria-label="Selecionar todos os resultados filtrados"
                                    checked={allSelected}
                                    disabled={filtered.length === 0}
                                    onChange={toggleAll}
                                    className="h-4 w-4 cursor-pointer accent-purple-700"
                                />

                            </th>

                            <th className="px-6 py-4">
                                Inscrito
                            </th>

                            <th className="px-4 py-4">
                                WhatsApp
                            </th>

                            <th className="px-4 py-4">
                                Graduação
                            </th>

                            <th className="px-4 py-4">
                                Curso
                            </th>

                            <th className="px-4 py-4">
                                Inscrição
                            </th>

                            <th className="px-4 py-4">
                                Status
                            </th>

                            <th className="px-4 py-4">
                                Contato
                            </th>

                        </tr>

                    </thead>

                    <tbody className="divide-y divide-gray-100">

                        {visibleLeads.map((lead) => (

                            <tr
                                key={lead.id}
                                className={`transition ${
                                    selectedIds.includes(lead.id)
                                        ? 'bg-purple-50'
                                        : 'hover:bg-gray-50'
                                }`}
                            >

                                <td className="px-4 py-5">

                                    <input
                                        type="checkbox"
                                        aria-label={`Selecionar ${lead.nome}`}
                                        checked={selectedIds.includes(lead.id)}
                                        onChange={() => toggleLead(lead.id)}
                                        className="h-4 w-4 cursor-pointer accent-purple-700"
                                    />

                                </td>

                                <td className="px-6 py-5">

                                    <div className="flex items-center gap-3">

                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-100 font-bold text-integrado-primary">
                                            {lead.nome.charAt(0).toUpperCase()}
                                        </div>

                                        <div>

                                            <p className="font-semibold text-gray-800">
                                                {lead.nome}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {lead.email}
                                            </p>

                                        </div>

                                    </div>

                                </td>

                                <td className="whitespace-nowrap px-4 py-5 text-gray-600">
                                    {lead.whatsapp}
                                </td>

                                <td className="px-4 py-5 text-gray-600">
                                    {lead.graduacao}
                                </td>

                                <td className="px-4 py-5 text-gray-600">
                                    {courseNames[lead.curso_slug] || lead.curso_slug}
                                </td>

                                <td className="whitespace-nowrap px-4 py-5 text-gray-500">
                                    {formatDate(lead.created_at)}
                                </td>

                                <td className="px-4 py-5">

                                    <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                                        statusStyles[lead.status] ||
                                        'bg-gray-100 text-gray-600'
                                    }`}>
                                        {lead.status}
                                    </span>

                                </td>

                                <td className="px-4 py-5">

                                    {/^[1-9][0-9](9[0-9]{8}|[2-5][0-9]{7})$/.test(lead.whatsapp) ? (

                                        <a
                                            href={`https://wa.me/55${lead.whatsapp}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`Contatar ${lead.nome} pelo WhatsApp`}
                                            className="inline-flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100"
                                        >
                                            <MessageCircle size={16} />
                                            Contatar
                                        </a>

                                    ) : (

                                        <span className="text-xs text-gray-400">
                                            Número inválido
                                        </span>

                                    )}

                                </td>

                            </tr>

                        ))}

                        {visibleLeads.length === 0 && (

                            <tr>

                                <td
                                    colSpan={8}
                                    className="px-6 py-16 text-center text-gray-400"
                                >
                                    Nenhum inscrito encontrado.
                                </td>

                            </tr>

                        )}

                    </tbody>

                </table>

            </div>

            <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 p-5">

                <p className="text-xs text-gray-500">

                    Mostrando {
                        filtered.length === 0
                            ? 0
                            : (currentPage - 1) * pageSize + 1
                    } até {
                        Math.min(
                            currentPage * pageSize,
                            filtered.length
                        )
                    } de {filtered.length} inscritos

                </p>

                <div className="flex items-center gap-3">

                    <button
                        type="button"
                        aria-label="Página anterior"
                        disabled={currentPage === 1}
                        onClick={() => setPage(currentPage - 1)}
                        className="rounded-lg border border-gray-200 p-2 disabled:opacity-30"
                    >
                        <ChevronLeft size={18} />
                    </button>

                    <span className="text-sm text-gray-600">
                        {currentPage} / {totalPages}
                    </span>

                    <button
                        type="button"
                        aria-label="Próxima página"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage(currentPage + 1)}
                        className="rounded-lg border border-gray-200 p-2 disabled:opacity-30"
                    >
                        <ChevronRight size={18} />
                    </button>

                </div>

            </footer>

        </article>
    );
}
