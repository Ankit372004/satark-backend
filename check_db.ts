import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';

dotenv.config();

const db = knex(knexConfig.development);

async function check() {
    try {
        console.log("Checking database state...");
        console.log(`Host: ${process.env.DB_HOST}`);
        console.log(`Database: ${process.env.DB_NAME}`);

        const count = await db("leads").count("id as count").first();
        console.log(`Row count in 'leads': ${count?.count}`);

        if (Number(count?.count) > 0) {
            const rows = await db("leads").select("token", "title").limit(5);
            console.log("Sample Data found:", rows);
        } else {
            console.log("Database is EMPTY.");
        }

    } catch (e) {
        console.error("ERROR checking database:", e);
    } finally {
        await db.destroy();
    }
}

check();
