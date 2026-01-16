
import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';

dotenv.config();
const db = knex(knexConfig.development);

async function check() {
    try {
        console.log("Checking DB Content...");
        const leads = await db("leads").select("title", "status", "category_id").orderBy("created_at", "desc").limit(10);
        const media = await db("media").select("file_path", "lead_id").limit(10);

        console.log("Recent Leads:");
        leads.forEach(l => console.log(`[${l.status}] ${l.title} (${l.category_id})`));

        console.log("\nMedia Samples:");
        media.forEach(m => console.log(`- ${m.file_path}`));

    } catch (e) {
        console.error(e);
    } finally {
        await db.destroy();
    }
}
check();
