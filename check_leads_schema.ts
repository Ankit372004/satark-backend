import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';

dotenv.config();
const db = knex(knexConfig.development);

async function checkLeadsSchema() {
    try {
        console.log("Checking schema for 'leads'...");
        const columns = await db("leads").columnInfo();
        console.log("Columns:", Object.keys(columns));
    } catch (e) {
        console.error(e);
    } finally {
        await db.destroy();
    }
}
checkLeadsSchema();
