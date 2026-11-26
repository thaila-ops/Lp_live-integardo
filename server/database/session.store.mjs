import session from 'express-session';
import db from './connection.mjs';

const SESSION_MAX_AGE = 8 * 60 * 60 * 1000;

function getExpiration(data) {
    const expires = data.cookie?.expires
        ? new Date(data.cookie.expires).getTime()
        : Date.now() + SESSION_MAX_AGE;

    if (!Number.isFinite(expires)) {
        throw new Error('Expiracao de sessao invalida.');
    }

    return expires;
}

export class SQLiteSessionStore extends session.Store {

    get(sid, callback) {
        try {
            const row = db.prepare(`
                SELECT session_data
                FROM sessions
                WHERE sid = ?
                AND expires_at > ?
            `).get(sid, Date.now());

            const data = row
                ? JSON.parse(row.session_data)
                : null;

            callback(null, data);

        } catch (error) {
            callback(error);
        }
    }

    set(sid, data, callback = () => {}) {
        try {
            const expires = getExpiration(data);

            if (expires <= Date.now()) {
                return this.destroy(sid, callback);
            }

            db.prepare(`
                INSERT INTO sessions (
                    sid,
                    session_data,
                    expires_at
                )
                VALUES (?, ?, ?)
                ON CONFLICT(sid) DO UPDATE SET
                    session_data = excluded.session_data,
                    expires_at = excluded.expires_at
            `).run(
                sid,
                JSON.stringify(data),
                expires
            );

            callback(null);

        } catch (error) {
            callback(error);
        }
    }

    destroy(sid, callback = () => {}) {
        try {
            db.prepare(`
                DELETE FROM sessions
                WHERE sid = ?
            `).run(sid);

            callback(null);

        } catch (error) {
            callback(error);
        }
    }

    touch(sid, data, callback = () => {}) {
        try {
            const expires = getExpiration(data);
            const now = Date.now();

            if (expires <= now) {
                return this.destroy(sid, callback);
            }

            db.prepare(`
                UPDATE sessions
                SET expires_at = ?,
                    session_data = json_set(
                        session_data,
                        '$.cookie',
                        json(?)
                    )
                WHERE sid = ?
                AND expires_at > ?
            `).run(
                expires,
                JSON.stringify(data.cookie),
                sid,
                now
            );

            callback(null);

        } catch (error) {
            callback(error);
        }
    }

    clearExpired() {
        db.prepare(`
            DELETE FROM sessions
            WHERE expires_at <= ?
        `).run(Date.now());
    }
}