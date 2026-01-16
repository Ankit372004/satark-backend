
import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';
dotenv.config();
const db = knex(knexConfig.development);
async function checkSchema() {
    try {
        const info = await db.raw("SELECT column_name FROM information_schema.columns WHERE table_name = 'lead_categories'");
        console.log("Columns:", info.rows.map(r => r.column_name));
    } catch (e) { console.error(e); } finally { await db.destroy(); }
}
checkSchema();
