import db from '../database/connection.mjs';
import {
    verifyPassword,
    hashPassword
} from '../utils/password.mjs';

const dummyHash = await hashPassword(
    'credencial-interna-invalida'
);

export async function login(req, res, next) {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            email.length > 254 ||
            password.length > 128 ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                error: 'Informe e-mail e senha.'
            });
        }

        const admin = db.prepare(`
            SELECT id, nome, email, password_hash
            FROM admins
            WHERE email = ?
            AND ativo = 1
        `).get(email.trim().toLowerCase());

        const valid = await verifyPassword(
            password,
            admin ? admin.password_hash : dummyHash
        );

        if (!admin || !valid) {
            return res.status(401).json({
                success: false,
                error: 'E-mail ou senha incorretos.'
            });
        }

        req.session.regenerate((error) => {
            if (error) return next(error);

            req.session.adminId = admin.id;

            req.session.save((error) => {
                if (error) return next(error);

                return res.status(200).json({
                    success: true,
                    admin: {
                        id: admin.id,
                        nome: admin.nome,
                        email: admin.email
                    }
                });
            });
        });

    } catch (error) {
        next(error);
    }
}

export function logout(req, res, next) {
    req.session.destroy((error) => {
        if (error) return next(error);

        res.clearCookie('integrado.sid', {
            path: '/'
        });

        return res.json({
            success: true,
            message: 'Sessão encerrada.'
        });
    });
}

export function me(req, res) {
    return res.json({
        success: true,
        admin: req.admin
    });
}