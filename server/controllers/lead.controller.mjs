
import { validateLead } from '../utils/validators.mjs';
import { createLead } from '../services/lead.service.mjs';

export function registerLead(req, res) {
    try {
        const validationError = validateLead(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                error: validationError,
            });
        }

        createLead(req.body);

        return res.status(201).json({
            success: true,
            mode: 'database',
            message: 'Inscrição realizada com sucesso!',
        });

    } catch (error) {

        if (error && error.errcode === 2067) {
            return res.status(409).json({
                success: false,
                code: 'DUPLICATE_LEAD',
                error: 'Já existe uma inscrição para esta live com os dados informados.',
            });
        }

        console.error('Falha interna ao registrar lead.');

        return res.status(500).json({
            success: false,
            error: 'Não foi possível concluir a inscrição.',
        });
    }
}
