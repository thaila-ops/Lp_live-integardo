import 'dotenv/config';

import express from 'express';
import helmet from 'helmet';
import session from 'express-session';

import db from './database/connection.mjs';
import { initializeDatabase } from './database/schema.mjs';
import { SQLiteSessionStore } from './database/session.store.mjs';

import leadRoutes from './routes/lead.routes.mjs';
import authRoutes from './routes/auth.routes.mjs';
import adminRoutes from './routes/admin.routes.mjs';

const app = express();

const PORT = Number(process.env.PORT || 3002);
const HOST = process.env.HOST || '127.0.0.1';

// Inicializacao do banco de dados
initializeDatabase();

// Configuracao das sessoes
const sessionStore = new SQLiteSessionStore();

// Limpeza inicial
sessionStore.clearExpired();

// Limpeza automatica a cada 15 minutos
const sessionCleanupInterval = setInterval(() => {
    try {
        sessionStore.clearExpired();
    } catch {
        console.error('Erro ao limpar sessoes expiradas.');
    }
}, 15 * 60 * 1000);

sessionCleanupInterval.unref();

const sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret || sessionSecret.length < 64) {
    throw new Error('SESSION_SECRET invalido.');
}

const production = process.env.NODE_ENV === 'production';

// Middlewares de seguranca
app.disable('x-powered-by');

app.use(helmet());

app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
});

app.use(express.json({
    limit: '16kb'
}));

// Middleware de sessao
app.use(session({
    name: 'integrado.sid',

    secret: sessionSecret,

    store: sessionStore,

    resave: false,
    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: production,
        sameSite: 'strict',
        maxAge: 8 * 60 * 60 * 1000,
        path: '/'
    }
}));

// Verificacao da disponibilidade da API
app.get('/api/health', (req, res) => {
    try {
        db.prepare('SELECT 1').get();

        return res.status(200).json({
            success: true,
            status: 'online',
            database: 'connected',
            mode: 'database'
        });

    } catch {
        return res.status(503).json({
            success: false,
            status: 'unavailable'
        });
    }
});

// Rotas de autenticacao
app.use('/api/auth', authRoutes);

// Rotas administrativas protegidas
app.use('/api/admin', adminRoutes);

// Rotas publicas de captacao de leads
app.use('/api', leadRoutes);

// Rotas inexistentes
app.use((req, res) => {
    return res.status(404).json({
        success: false,
        error: 'Rota nao encontrada.'
    });
});

// Tratamento de erros
app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            success: false,
            error: 'JSON invalido.'
        });
    }

    if (err.type === 'entity.too.large') {
        return res.status(413).json({
            success: false,
            error: 'Requisicao muito grande.'
        });
    }

    console.error('Erro interno da aplicacao.');

    return res.status(500).json({
        success: false,
        error: 'Erro interno do servidor.'
    });
});

// Inicializacao do servidor
const server = app.listen(PORT, HOST, () => {
    console.log('============================');
    console.log('API Integrado - Pos-Graduacao');
    console.log(`Servidor: http://${HOST}:${PORT}`);
    console.log('Banco de dados: SQLite');
    console.log(
        `Modo: ${production ? 'Producao' : 'Desenvolvimento local'}`
    );
    console.log('============================');
});

// Encerramento seguro
function shutdown() {
    clearInterval(sessionCleanupInterval);

    server.close(() => {
        db.close();
        process.exit(0);
    });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);