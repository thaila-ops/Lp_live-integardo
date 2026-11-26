import db from '../database/connection.mjs';
import { normalizePhone } from '../utils/validators.mjs';

function optionalText(value, limit = 300) {
    return typeof value === 'string' ?
        value.trim().slice(0, limit) :
        '';
}

export function createLead(data) {
    const statement = db.prepare(`
        INSERT INTO leads (
            nome,
            email,
            whatsapp,
            graduacao,
            curso_slug,
            consentimento,
            pagina,
            utm_source,
            utm_medium,
            utm_campaign,
            utm_content,
            utm_term
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = statement.run(
        data.nome.trim(),
        data.email.trim().toLowerCase(),
        normalizePhone(data.whatsapp),
        data.graduacao,
        data.cursoSlug,
        1,
        optionalText(data.pagina, 2000),
        optionalText(data.utm_source),
        optionalText(data.utm_medium),
        optionalText(data.utm_campaign),
        optionalText(data.utm_content),
        optionalText(data.utm_term)
    );

    return {
        id: Number(result.lastInsertRowid),
    };
}