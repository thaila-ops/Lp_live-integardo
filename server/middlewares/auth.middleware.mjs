import db from '../database/connection.mjs';

export function requireAuth(req, res, next) {

    if (!req.session || !req.session.adminId) {
        return res.status(401).json({
            success: false,
            error: 'Acesso não autorizado.'
        });
    }

    const admin = db.prepare(`
        SELECT id, nome, email
        FROM admins
        WHERE id = ?
        AND ativo = 1
    `).get(req.session.adminId);

    if (!admin) {
        return res.status(401).json({
            success: false,
            error: 'Sessão inválida.'
        });
    }

    req.admin = admin;

    next();
}