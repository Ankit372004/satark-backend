import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

const { Client } = pg;

const config = {
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 5432,
    database: 'postgres', // Connect to default DB to create new one
};

async function setup() {
    console.log(`Connecting to ${config.host}:${config.port} as ${config.user}...`);
    const client = new Client(config);

    try {
        await client.connect();

        const targetDb = process.env.DB_NAME || 'satark_db';

        // Check if DB exists
        const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = '${targetDb}'`);
        if (res.rowCount === 0) {
            console.log(`Database ${targetDb} not found. Creating...`);
            await client.query(`CREATE DATABASE "${targetDb}"`);
            console.log(`Database ${targetDb} created successfully.`);
        } else {
            console.log(`Database ${targetDb} already exists.`);
        }
    } catch (err: any) {
        console.error("Database Setup Error:", err.message);
        console.error("Ensure PostgreSQL is running and credentials in .env are correct.");
    } finally {
        await client.end();
    }
}

setup();
