import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    // 1. Drop old enum column (data loss acceptable in dev)
    await knex.schema.alterTable("leads", (table) => {
        table.dropColumn("reward_status");
    });

    // 2. Add new enum column with correct values
    await knex.schema.alterTable("leads", (table) => {
        table.enum("reward_status", ["NONE", "ACTIVE", "PENDING_APPROVAL", "APPROVED", "CLAIMED"]).defaultTo("NONE");
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable("leads", (table) => {
        table.dropColumn("reward_status");
    });

    // Restore old enum (approximate)
    await knex.schema.alterTable("leads", (table) => {
        table.enum("reward_status", ["NONE", "RECOMMENDED", "APPROVED", "CLAIMED"]).defaultTo("NONE");
    });
}
