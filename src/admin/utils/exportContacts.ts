
import type { Lead } from '../types/admin.types';

function escapeVCard(value: string): string {
    return value
        .replace(/\\/g, '\\\\')
        .replace(/\r\n|\r|\n/g, '\\n')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

function getValidContacts(leads: Lead[]): Lead[] {
    const phones = new Set<string>();

    return leads.filter((lead) => {
        const phone = lead.whatsapp;

        const valid =
            /^[1-9][0-9](9[0-9]{8}|[2-5][0-9]{7})$/.test(phone);

        if (!valid || phones.has(phone)) {
            return false;
        }

        phones.add(phone);

        return true;
    });
}

function foldVCardLine(line: string): string {
    const encoder = new TextEncoder();
    let result = '';
    let length = 0;

    for (const character of line) {
        const size = encoder.encode(character).length;

        if (length + size > 75) {
            result += '\r\n ';
            length = 1;
        }

        result += character;
        length += size;
    }

    return result;
}

export function exportContacts(leads: Lead[]) {
    const contacts = getValidContacts(leads);

    if (contacts.length === 0) {
        throw new Error('Nenhum contato válido para exportar.');
    }

    const content = contacts.map((lead) => {
        const name = escapeVCard(`${lead.nome} - Live Integrado`);

        return [
            'BEGIN:VCARD',
            'VERSION:3.0',
            `FN:${name}`,
            `N:${name};;;;`,
            `TEL;TYPE=CELL:+55${lead.whatsapp}`,
            'END:VCARD'
        ].map(foldVCardLine).join('\r\n');
    }).join('\r\n') + '\r\n';

    const blob = new Blob([content], {
        type: 'text/vcard;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    const date = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `contatos-live-integrado-${date}.vcf`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyPhoneNumbers(leads: Lead[]) {
    const contacts = getValidContacts(leads);

    if (contacts.length === 0) {
        throw new Error('Nenhum número válido para copiar.');
    }

    const numbers = contacts
        .map((lead) => `+55${lead.whatsapp}`)
        .join('\n');

    await navigator.clipboard.writeText(numbers);

    return contacts.length;
}
