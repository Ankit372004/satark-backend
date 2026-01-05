import knex from 'knex';
import { config } from '../config/env.js';
const knexInstance = knex.default || knex;
const db = knexInstance({
    client: 'pg',
    connection: {
        host: config.db.host,
        port: config.db.port,
        user: config.db.user,
        password: config.db.password,
        database: config.db.database,
        ssl: config.nodeEnv === 'production' ? { rejectUnauthorized: false } : false,
    },
    pool: {
        min: 2,
        max: 10,
    },
    migrations: {
        tableName: 'knex_migrations',
        directory: '../migrations',
    },
});
export default db;
//# sourceMappingURL=knex.js.map