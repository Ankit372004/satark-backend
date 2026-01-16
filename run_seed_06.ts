import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';
import { seed } from './src/db/seeds/06_comprehensive_seed.js';

dotenv.config();

// Fix for default export issue
const config = knexConfig.development || knexConfig;
const db = knex(config);

async function run() {
    try {
        console.log("Running Seed 06 (Comprehensive Details)...");
        await seed(db);
        console.log("Seed 06 completed successfully.");
    } catch (e) {
        console.error("Seed 06 failed:", e);
    } finally {
        await db.destroy();
    }
}

run();
