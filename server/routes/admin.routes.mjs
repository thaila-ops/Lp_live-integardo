import { Router } from 'express';

import {
    listLeads,
    dashboardStats,
    changeLeadStatus
} from '../controllers/admin.controller.mjs';

import {
    requireAuth
} from '../middlewares/auth.middleware.mjs';

const router = Router();

function requireTrustedOrigin(req, res, next) {

    const origin = req.get('Origin');

    const allowedOrigins = (
            process.env.CORS_ORIGINS || ''
        )
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

    if (origin && !allowedOrigins.includes(origin)) {

        return res.status(403).json({
            success: false,
            error: 'Origem não autorizada.'
        });

    }

    if (!req.is('application/json')) {

        return res.status(415).json({
            success: false,
            error: 'Formato de conteúdo inválido.'
        });

    }

    next();
}

router.use(requireAuth);

router.get('/leads', listLeads);

router.get('/stats', dashboardStats);

router.patch(
    '/leads/:id/status',
    requireTrustedOrigin,
    changeLeadStatus
);

export default router;