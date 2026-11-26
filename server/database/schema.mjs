import db from './connection.mjs';

export function initializeDatabase() {
    db.exec(`
        CREATE TABLE IF NOT EXISTS leads (
            id INTEGER PRIMARY KEY AUTOINCREMENT,

            nome TEXT NOT NULL,
            email TEXT NOT NULL,
            whatsapp TEXT NOT NULL,

            graduacao TEXT NOT NULL CHECK (
                graduacao IN ('Sim', 'Não', 'Graduando')
            ),

            curso_slug TEXT NOT NULL,

            consentimento INTEGER NOT NULL CHECK (
                consentimento = 1
            ),

            consentimento_em TEXT NOT NULL
                DEFAULT CURRENT_TIMESTAMP,

            status TEXT NOT NULL DEFAULT 'Novo'
                CHECK (
                    status IN (
                        'Novo',
                        'Em atendimento',
                        'Convertido',
                        'Finalizado'
                    )
                ),

            pagina TEXT,
            utm_source TEXT,
            utm_medium TEXT,
            utm_campaign TEXT,
            utm_content TEXT,
            utm_term TEXT,

            created_at TEXT NOT NULL
                DEFAULT CURRENT_TIMESTAMP,

            updated_at TEXT NOT NULL
                DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS admins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,

            ativo INTEGER NOT NULL DEFAULT 1
                CHECK (ativo IN (0, 1)),

            created_at TEXT NOT NULL
                DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS sessions (
            sid TEXT PRIMARY KEY,
            session_data TEXT NOT NULL,
            expires_at INTEGER NOT NULL
        );

               CREATE INDEX IF NOT EXISTS idx_leads_email
            ON leads(email);

        CREATE UNIQUE INDEX IF NOT EXISTS ux_leads_curso_email
            ON leads(curso_slug, LOWER(TRIM(email)));

        CREATE UNIQUE INDEX IF NOT EXISTS ux_leads_curso_whatsapp
            ON leads(curso_slug, whatsapp);

        CREATE INDEX IF NOT EXISTS idx_leads_status
            ON leads(status);

        CREATE INDEX IF NOT EXISTS idx_leads_curso
            ON leads(curso_slug);

        CREATE INDEX IF NOT EXISTS idx_sessions_expiration
            ON sessions(expires_at);
    `);

    console.log('Banco de dados inicializado!');
}