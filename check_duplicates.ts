import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';

dotenv.config();

const config = knexConfig.development || knexConfig;
const db = knex(config);

async function checkDuplicates() {
    try {
        console.log("Checking for duplicate leads...");

        const leads = await db("leads")
            .select("id", "title", "token", "status")
            .whereILike("title", "%Vikram%")
            .orWhereILike("title", "%Shaka%");

        console.log(`Found ${leads.length} leads matching 'Vikram':`);
        leads.forEach(l => console.log(`- [${l.status}] ${l.title} (${l.id})`));

        if (leads.length > 1) {
            console.log("\nDUPLICATES DETECTED. Cleaning up...");
            // Keep the first one, delete others
            const toDelete = leads.slice(1).map(l => l.id);
            await db("leads").whereIn("id", toDelete).del();
            console.log(`Deleted ${toDelete.length} duplicate leads.`);
        } else {
            console.log("\nNo duplicates found.");
        }

    } catch (e) {
        console.error("Error checking duplicates:", e);
    } finally {
        await db.destroy();
    }
}

checkDuplicates();
