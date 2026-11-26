import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import {
    registerLead
} from '../controllers/lead.controller.mjs';

const router = Router();

const leadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
        success: false,
        error: 'Muitas tentativas. Tente novamente mais tarde.',
    },
});

router.post('/contatos', leadLimiter, registerLead);

export default router;