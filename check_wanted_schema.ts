import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';

dotenv.config();
const db = knex(knexConfig.development);

async function checkSchema() {
    try {
        console.log("Checking schema for 'wanted_persons'...");
        const columns = await db("wanted_persons").columnInfo();
        console.log(Object.keys(columns));
    } catch (e) {
        console.error(e);
    } finally {
        await db.destroy();
    }
}
checkSchema();
