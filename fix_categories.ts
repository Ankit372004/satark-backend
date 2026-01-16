import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';

dotenv.config();
const db = knex(knexConfig.development);

async function checkCategories() {
    try {
        console.log("Checking Categories...");
        const cats = await db("lead_categories").select("*");
        console.log(cats);

        // Insert wanted_person if missing
        const exists = cats.find(c => c.id === 'wanted_person');
        if (!exists) {
            console.log("Inserting 'wanted_person' category...");
            await db("lead_categories").insert({
                id: 'wanted_person',
                name: 'Wanted Person',
                description: 'Fugitives and Wanted Persons'
            });
            console.log("Inserted.");
        }
    } catch (e) {
        console.error(e);
    } finally {
        await db.destroy();
    }
}
checkCategories();
