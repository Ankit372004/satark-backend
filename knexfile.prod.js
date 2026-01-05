import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const config = {
    client: 'pg',
    connection: {
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT) || 5432,
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'password',
        database: process.env.DB_NAME || 'satark_db',
    },
    migrations: {
        directory: './dist/src/db/migrations',
        extension: 'js',
        loadExtensions: ['.js']
    },
    seeds: {
        directory: './dist/src/db/seeds',
        extension: 'js',
        loadExtensions: ['.js']
    },
};

export default {
    development: config,
    production: config
};
