import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';

dotenv.config();
const db = knex(knexConfig.development);

async function checkGoldenRecord() {
    try {
        const record = await db('leads').where({ token: 'INT-DL-007' }).first();
        if (record) {
            console.log("Golden Record Found:", record.title);
            console.log("Details:", JSON.stringify(record.details, null, 2));

            // Validation
            const details = typeof record.details === 'string' ? JSON.parse(record.details) : record.details;
            if (details.confidence === 'HIGH' && details.vehicle_details.includes('TATA 407')) {
                console.log("SUCCESS: All fields verified.");
            } else {
                console.error("FAILURE: Fields missing or incorrect.");
            }
        } else {
            console.error("FAILURE: Golden record not found.");
        }
    } catch (e) {
        console.error(e);
    } finally {
        await db.destroy();
    }
}

checkGoldenRecord();
