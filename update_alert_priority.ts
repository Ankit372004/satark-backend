
import db from './src/db/knex.js';

async function updateAlertPriority() {
    console.log("🚀 Updating Lead Priority & Pin...");

    try {
        const leadId = "9ab9b4ce-07a0-4ef1-83fd-a96fdf9b6153";

        const count = await db('leads')
            .where({ id: leadId })
            .update({
                priority: 'CRITICAL', // CRITICAL usually maps to Red
                is_pinned: true,
                updated_at: new Date()
            });

        if (count) {
            console.log(`✅ Updated Lead ${leadId} -> CRITICAL + PINNED`);
        } else {
            console.error(`❌ Lead ${leadId} not found!`);
        }

    } catch (error) {
        console.error("❌ DB Error:", error);
    } finally {
        await db.destroy();
    }
}

updateAlertPriority();
