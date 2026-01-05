import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable("leads", (table) => {
        table.enum("reward_status", ["NONE", "RECOMMENDED", "APPROVED", "CLAIMED"]).defaultTo("NONE");
        table.uuid("reward_approved_by").references("id").inTable("users"); // DCP ID
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable("leads", (table) => {
        table.dropColumn("reward_approved_by");
        table.dropColumn("reward_status");
    });
}
