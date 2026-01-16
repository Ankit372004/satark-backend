
import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';
dotenv.config();
const db = knex(knexConfig.development);
async function checkCats() {
    try {
        const rows = await db("lead_categories").select("*");
        console.log("Categories:", rows);
    } catch (e) { console.error(e); } finally { await db.destroy(); }
}
checkCats();
