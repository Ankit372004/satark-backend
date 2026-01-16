import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable("leads", (table) => {
        table.boolean("is_pinned").defaultTo(false);
        table.integer("intelligence_rating").defaultTo(0); // 0-5 stars
        table.text("internal_notes"); // Green Noting for internal enquiry
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable("leads", (table) => {
        table.dropColumn("is_pinned");
        table.dropColumn("intelligence_rating");
        table.dropColumn("internal_notes");
    });
}
