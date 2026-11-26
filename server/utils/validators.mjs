export function validateEmail(email) {
    if (typeof email !== 'string') return false;

    const value = email.trim();

    if (value.length > 254) return false;

    const regex =
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,63}$/;

    return regex.test(value);
}

export function normalizePhone(phone) {
    if (typeof phone !== 'string') return '';

    if (!/^[\d\s()+-]+$/.test(phone)) return '';

    let digits = phone.replace(/\D/g, '');

    if (
        digits.startsWith('55') &&
        (digits.length === 12 || digits.length === 13)
    ) {
        digits = digits.slice(2);
    }

    return digits;
}

export function validatePhone(phone) {
    const digits = normalizePhone(phone);

    const regex =
        /^[1-9][0-9](9[0-9]{8}|[2-5][0-9]{7})$/;

    return regex.test(digits);
}

export function validateLead(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Dados inválidos.';
    }

    if (
        typeof data.nome !== 'string' ||
        data.nome.trim().length < 3 ||
        data.nome.trim().length > 150
    ) {
        return 'Informe seu nome completo.';
    }

    if (!validateEmail(data.email)) {
        return 'Informe um e-mail válido.';
    }

    if (!validatePhone(data.whatsapp)) {
        return 'Informe um telefone válido com DDD.';
    }

    if (!['Sim', 'Não', 'Graduando'].includes(data.graduacao)) {
        return 'Selecione sua situação acadêmica.';
    }

    if (data.consentimento !== true) {
        return 'É necessário autorizar o contato.';
    }

    if (data.cursoSlug !== 'live-enfermagem-urgencia-2027') {
        return 'Curso inválido.';
    }

    return null;
}