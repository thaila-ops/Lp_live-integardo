
import 'dotenv/config';

import express from 'express';
import helmet from 'helmet';
import session from 'express-session';

import path from 'node:path';
import { fileURLToPath } from 'node:url';

import db from './database/connection.mjs';
import { initializeDatabase } from './database/schema.mjs';
import { SQLiteSessionStore } from './database/session.store.mjs';

import leadRoutes from './routes/lead.routes.mjs';
import authRoutes from './routes/auth.routes.mjs';
import adminRoutes from './routes/admin.routes.mjs';

const app = express();

const PORT = Number(process.env.PORT || 3002);
const HOST = process.env.HOST || '127.0.0.1';
const production = process.env.NODE_ENV === 'production';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(__dirname, '../dist');

const sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret || sessionSecret.length < 64) {
    throw new Error('SESSION_SECRET invalido.');
}

// Proxy reverso
if (production && process.env.TRUST_PROXY === '1') {
    app.set('trust proxy', 1);
}

// Banco de dados
initializeDatabase();

// Sessoes
const sessionStore = new SQLiteSessionStore();

sessionStore.clearExpired();

const sessionCleanupInterval = setInterval(() => {
    try {
        sessionStore.clearExpired();
    } catch {
        console.error('Erro ao limpar sessoes expiradas.');
    }
}, 15 * 60 * 1000);

sessionCleanupInterval.unref();

// Seguranca
app.disable('x-powered-by');

app.use(helmet());

app.use(
    ['/api', '/enfermagem/api'],
    (req, res, next) => {
        res.setHeader('Cache-Control', 'no-store');
        next();
    }
);

app.use(express.json({
    limit: '16kb'
}));

// Autenticacao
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

// Router da API
const apiRouter = express.Router();

// Health check
apiRouter.get('/health', (req, res) => {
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

// Rotas da API
apiRouter.use('/auth', authRoutes);
apiRouter.use('/admin', adminRoutes);
apiRouter.use('/', leadRoutes);

// Rotas inexistentes da API
apiRouter.use((req, res) => {
    return res.status(404).json({
        success: false,
        error: 'Rota nao encontrada.'
    });
});

// Compatibilidade local e producao
app.use('/api', apiRouter);
app.use('/enfermagem/api', apiRouter);

// Frontend compilado
if (production) {

    // Redireciona a raiz para a LP
    app.get('/', (req, res) => {
        return res.redirect('/enfermagem/');
    });

    // Arquivos estaticos
    app.use(
        '/enfermagem',
        express.static(distPath, {
            index: 'index.html',
            dotfiles: 'deny'
        })
    );

    // Rotas do React Router
    app.get('/enfermagem/{*splat}', (req, res) => {
        return res.sendFile(
            path.join(distPath, 'index.html')
        );
    });
}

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

// Inicializacao
const server = app.listen(PORT, HOST, () => {

    console.log('============================');
    console.log('Integrado - Pos-Graduacao');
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
