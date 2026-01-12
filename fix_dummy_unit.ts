import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';

dotenv.config();
const db = knex(knexConfig.development);

async function checkUnit() {
    try {
        const id = '11111111-1111-1111-1111-111111111111';
        console.log(`Checking for unit ${id}...`);
        const unit = await db("units").where("id", id).first();
        if (unit) {
            console.log("Unit FOUND:", unit);
        } else {
            console.log("Unit NOT FOUND. Creating it...");
            await db("units").insert({
                id: id,
                name: "General HQ (Placeholder)",
                type: "HQ",
                jurisdiction_area: "Delhi",
                parent_unit_id: null
            });
            console.log("Unit Created.");
        }
    } catch (e) {
        console.error("Error:", e);
    } finally {
        await db.destroy();
    }
}
checkUnit();
