import db from './connection.mjs';
import { initializeDatabase } from './schema.mjs';

try {
    initializeDatabase();

    const tables = db.prepare(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
          AND name NOT LIKE 'sqlite_%'
        ORDER BY name
    `).all();

    console.table(tables);

    console.log('SQLite configurado com sucesso!');
} finally {
    db.close();
}