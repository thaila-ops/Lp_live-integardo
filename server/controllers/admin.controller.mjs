import {
    getLeads,
    getStats,
    updateLeadStatus
} from '../services/admin.service.mjs';

const allowedStatuses = [
    'Novo',
    'Em atendimento',
    'Convertido',
    'Finalizado'
];

// Consultar todos os inscritos
export function listLeads(req, res, next) {

    try {

        const leads = getLeads();

        return res.status(200).json({
            success: true,
            total: leads.length,
            leads
        });

    } catch (error) {

        next(error);

    }
}

// Consultar indicadores do dashboard
export function dashboardStats(req, res, next) {

    try {

        const stats = getStats();

        return res.status(200).json({
            success: true,
            stats
        });

    } catch (error) {

        next(error);

    }
}

// Atualizar status de um inscrito
export function changeLeadStatus(req, res, next) {

    try {

        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {

            return res.status(400).json({
                success: false,
                error: 'Identificador inválido.'
            });

        }

        const status = req.body && req.body.status;

        if (!allowedStatuses.includes(status)) {

            return res.status(400).json({
                success: false,
                error: 'Status inválido.'
            });

        }

        const lead = updateLeadStatus(id, status);

        if (!lead) {

            return res.status(404).json({
                success: false,
                error: 'Inscrito não encontrado.'
            });

        }

        return res.status(200).json({
            success: true,
            message: 'Status atualizado com sucesso!',
            lead
        });

    } catch (error) {

        next(error);

    }
}