import db from '../database/connection.mjs';

export function getLeads() {
    return db.prepare(`
        SELECT
            id,
            nome,
            email,
            whatsapp,
            graduacao,
            curso_slug,
            status,
            created_at,
            updated_at
        FROM leads
        ORDER BY created_at DESC, id DESC
    `).all();
}

export function getStats() {
    return db.prepare(`
        SELECT
            COUNT(*) AS total,

            COUNT(
                CASE WHEN status = 'Novo'
                THEN 1 END
            ) AS novos,

            COUNT(
                CASE WHEN status = 'Em atendimento'
                THEN 1 END
            ) AS em_atendimento,

            COUNT(
                CASE WHEN status = 'Convertido'
                THEN 1 END
            ) AS convertidos,

            COUNT(
                CASE WHEN status = 'Finalizado'
                THEN 1 END
            ) AS finalizados

        FROM leads
    `).get();
}
export function updateLeadStatus(id, status) {

    const result = db.prepare(`
        UPDATE leads
        SET
            status = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `).run(status, id);

    if (result.changes === 0) {
        return null;
    }

    return db.prepare(`
        SELECT
            id,
            nome,
            email,
            whatsapp,
            graduacao,
            curso_slug,
            status,
            created_at,
            updated_at
        FROM leads
        WHERE id = ?
    `).get(id);
}