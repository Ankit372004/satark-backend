import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable("leads", (table) => {
        table.string("reporter_name").nullable();
        table.string("reporter_contact").nullable();
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable("leads", (table) => {
        table.dropColumn("reporter_contact");
        table.dropColumn("reporter_name");
    });
}
