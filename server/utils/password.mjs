import {
    randomBytes,
    scrypt,
    timingSafeEqual
} from 'node:crypto';

import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

export async function hashPassword(password) {
    const salt = randomBytes(16).toString('hex');

    const hash = await scryptAsync(
        password,
        salt,
        64
    );

    return `${salt}:${hash.toString('hex')}`;
}

export async function verifyPassword(password, storedHash) {
    if (
        typeof password !== 'string' ||
        typeof storedHash !== 'string'
    ) {
        return false;
    }

    const parts = storedHash.split(':');

    if (parts.length !== 2) return false;

    const [salt, hash] = parts;

    if (!/^[a-f0-9]{32}$/.test(salt) ||
        !/^[a-f0-9]{128}$/.test(hash)
    ) {
        return false;
    }

    const result = await scryptAsync(
        password,
        salt,
        64
    );

    return timingSafeEqual(
        Buffer.from(hash, 'hex'),
        result
    );
}