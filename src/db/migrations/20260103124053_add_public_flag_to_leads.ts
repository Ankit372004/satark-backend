import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable("leads", (table) => {
        table.boolean("is_public").defaultTo(true); // Default to public for now so mock data shows up
        table.string("reward_amount").nullable();
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable("leads", (table) => {
        table.dropColumn("reward_amount");
        table.dropColumn("is_public");
    });
}
