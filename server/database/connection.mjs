import 'dotenv/config';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';


const root = fileURLToPath(
    new URL('../../',
        import.meta.url)
);


const databasePath = resolve(
    root,
    process.env.DB_PATH || 'data/leads.sqlite'
);


mkdirSync(dirname(databasePath), {
    recursive: true,
});


const db = new DatabaseSync(databasePath);

// Configuracoes do SQLite
db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
`);

export default db;