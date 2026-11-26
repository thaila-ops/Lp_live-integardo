import session from 'express-session';
import db from './connection.mjs';

export class SQLiteSessionStore extends session.Store {

    get(sid, callback) {
        try {
            const row = db.prepare(`
                SELECT session_data
                FROM sessions
                WHERE sid = ?
                AND expires_at > ?
            `).get(sid, Date.now());

            const data = row ?
                JSON.parse(row.session_data) :
                null;

            callback(null, data);

        } catch (error) {
            callback(error);
        }
    }

    set(sid, data, callback = () => {}) {
        try {
            const expires = (data.cookie && data.cookie.expires) ?
                new Date(data.cookie.expires).getTime() :
                Date.now() + 28800000;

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

    touch(sid, data, callback) {
        this.set(sid, data, callback);
    }

    clearExpired() {
        db.prepare(`
            DELETE FROM sessions
            WHERE expires_at <= ?
        `).run(Date.now());
    }
}