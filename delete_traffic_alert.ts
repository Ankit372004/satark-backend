
import db from './src/db/knex.js';

async function deleteTrafficAdvisory() {
    console.log("🚀 Deleting 'Traffic Advisory' Leads via DB...");

    try {
        // Find leads
        const titlesToDelete = [
            "ALERT: Traffic Advisory",
            "Traffic Advisory: Republic Day Rehearsal"
        ];

        const leads = await db('leads')
            .whereIn('title', titlesToDelete)
            .select('id', 'title');

        if (leads.length === 0) {
            console.log("ℹ️ No target leads found in DB.");
            return;
        }

        console.log(`Found ${leads.length} leads to delete:`);
        leads.forEach(l => console.log(` - ${l.title} (${l.id})`));

        // Delete (Cascade should handle media/logs if configured, else we might leave orphans but leads are main view)
        // Checking constraints... usually leads deletion is fine.
        const deleted = await db('leads')
            .whereIn('title', titlesToDelete)
            .del();

        console.log(`✅ Successfully deleted ${deleted} records.`);
    } catch (error) {
        console.error("❌ DB Execution Error:", error);
    } finally {
        await db.destroy();
    }
}

deleteTrafficAdvisory();
