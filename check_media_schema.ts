import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';

dotenv.config();
const db = knex(knexConfig.development);

async function checkMediaSchema() {
    try {
        console.log("Checking MEDIA schema...");
        const columns = await db("media").columnInfo();
        console.log("Media Columns:", Object.keys(columns));
    } catch (e) {
        console.error(e);
    } finally {
        await db.destroy();
    }
}
checkMediaSchema();
