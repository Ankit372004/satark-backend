import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';

dotenv.config();
const db = knex(knexConfig.development);

async function forceCategory() {
    try {
        console.log("Force Inserting 'wanted_person' category...");
        await db("lead_categories").insert({
            id: 'wanted_person',
            name: 'Wanted Person',
            description: 'Fugitives and Wanted Persons'
        }).onConflict('id').ignore();
        console.log("Inserted (or ignored).");
    } catch (e) {
        console.error("Error inserting category:", e);
    } finally {
        await db.destroy();
    }
}
forceCategory();
