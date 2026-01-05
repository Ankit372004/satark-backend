export async function up(knex) {
    await knex.schema.alterTable("leads", (table) => {
        table.enum("reward_status", ["NONE", "RECOMMENDED", "APPROVED", "CLAIMED"]).defaultTo("NONE");
        table.uuid("reward_approved_by").references("id").inTable("users"); // DCP ID
    });
}
export async function down(knex) {
    await knex.schema.alterTable("leads", (table) => {
        table.dropColumn("reward_approved_by");
        table.dropColumn("reward_status");
    });
}
//# sourceMappingURL=20250103000000_add_reward_status.js.map