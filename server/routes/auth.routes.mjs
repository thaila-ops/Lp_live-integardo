import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import {
    login,
    logout,
    me
} from '../controllers/auth.controller.mjs';

import {
    requireAuth
} from '../middlewares/auth.middleware.mjs';

const router = Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests: true,

    message: {
        success: false,
        error: 'Muitas tentativas. Aguarde 15 minutos.'
    }
});

// Proteção adicional para as requisições
// de alteração da sessão pelo navegador.
function requireTrustedOrigin(req, res, next) {
    const origin = req.get('Origin');

    const allowed = (
        process.env.CORS_ORIGINS || ''
    ).split(',').map(value => value.trim());

    if (origin && !allowed.includes(origin)) {
        return res.status(403).json({
            success: false,
            error: 'Origem não autorizada.'
        });
    }

    if (!req.is('application/json')) {
        return res.status(415).json({
            success: false,
            error: 'Formato inválido.'
        });
    }

    next();
}

router.post(
    '/login',
    requireTrustedOrigin,
    loginLimiter,
    login
);

router.post(
    '/logout',
    requireTrustedOrigin,
    requireAuth,
    logout
);

router.get('/me', requireAuth, me);

export default router;