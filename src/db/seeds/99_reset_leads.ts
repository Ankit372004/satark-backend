import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
    // Deletes ALL existing entries in leads and media tables
    await knex("media").del();
    await knex("leads").del();

    // Reset sequences if necessary (Postgres specific usually, but 'del' is safer than truncate for FKs sometimes if cascade isn't perfect, but here we want to clear them)
    // Actually TRUNCATE with CASCADE is better for clean slate
    await knex.raw('TRUNCATE TABLE leads, media RESTART IDENTITY CASCADE');

    console.log("CLEAN SLATE: Purged all leads and media.");
};
