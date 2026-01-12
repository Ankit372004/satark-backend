import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable("leads", (table) => {
        table.uuid("parent_lead_id").references("id").inTable("leads").onDelete("CASCADE").nullable();
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable("leads", (table) => {
        table.dropColumn("parent_lead_id");
    });
}
