import db from '../database/connection.mjs';
import { hashPassword } from '../utils/password.mjs';
import { validateEmail } from '../utils/validators.mjs';
import { initializeDatabase } from '../database/schema.mjs';

async function main() {
    initializeDatabase();

    const nome = (process.env.ADMIN_NAME || '').trim();

    const email = (process.env.ADMIN_EMAIL || '')
        .trim()
        .toLowerCase();

    const password = process.env.ADMIN_PASSWORD;



    if (!nome ||
        nome.length > 150 ||
        !validateEmail(email) ||
        !password
    ) {
        throw new Error('Dados administrativos invalidos.');
    }

    if (password.length < 12 || password.length > 128) {
        throw new Error(
            'A senha deve possuir entre 12 e 128 caracteres.'
        );
    }

    const existingAdmin = db.prepare(`
        SELECT id
        FROM admins
        WHERE email = ?
    `).get(email);

    if (existingAdmin) {
        throw new Error('Administrador ja cadastrado.');
    }

    const passwordHash = await hashPassword(password);

    db.prepare(`
        INSERT INTO admins (
            nome,
            email,
            password_hash
        )
        VALUES (?, ?, ?)
    `).run(nome, email, passwordHash);

    console.log('Administrador criado com sucesso!');
}

try {
    await main();
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
} finally {
    db.close();
}