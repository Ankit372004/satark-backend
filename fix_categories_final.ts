import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';

dotenv.config();
const db = knex(knexConfig.development);

async function checkAndFixCategories() {
    try {
        console.log("Checking lead_categories schema...");
        const columns = await db("lead_categories").columnInfo();
        console.log("Columns:", Object.keys(columns));

        // Construct valid insert object based on columns
        const colNames = Object.keys(columns);
        const insertObj: any = { id: 'wanted_person' };

        if (colNames.includes('name')) insertObj.name = 'Wanted Person';
        else if (colNames.includes('label')) insertObj.label = 'Wanted Person';

        if (colNames.includes('description')) insertObj.description = 'Fugitives';

        console.log("Inserting:", insertObj);
        await db("lead_categories").insert(insertObj).onConflict('id').ignore();
        console.log("Inserted.");

    } catch (e) {
        console.error(e);
    } finally {
        await db.destroy();
    }
}
checkAndFixCategories();
