import knex from 'knex';
import knexConfig from './knexfile.js'; // Use .js extension for resolution
import dotenv from 'dotenv';
import { seed } from './src/db/seeds/03_diverse_leads_seed.js'; // Use .js extension for resolution

dotenv.config();

// Fix for default export issue if any
const config = knexConfig.development || knexConfig;
const db = knex(config);

async function run() {
    try {
        console.log("Running Seed 03...");
        await seed(db);
        console.log("Seed 03 completed successfully.");
    } catch (e) {
        console.error("Seed 03 failed:", e);
    } finally {
        await db.destroy();
    }
}

run();
