
import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';
dotenv.config();
const db = knex(knexConfig.development);
async function checkConstraint() {
    try {
        const res = await db.raw("SELECT conname, pg_get_constraintdef(oid) FROM pg_constraint WHERE conname = 'leads_status_check'");
        console.log("Constraint:", res.rows[0]);
    } catch (e) { console.error(e); } finally { await db.destroy(); }
}
checkConstraint();
