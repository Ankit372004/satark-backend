import db from './src/db/knex.js';

async function checkMedia() {
    try {
        const media = await db('media').select('*').limit(20);
        console.log('--- Media Records ---');
        console.log(JSON.stringify(media, null, 2));
        console.log('---------------------');
    } catch (error) {
        console.error('Error checking media:', error);
    } finally {
        process.exit(0);
    }
}

checkMedia();
