export async function up(knex) {
    await knex.schema.alterTable("leads", (table) => {
        table.boolean("is_public").defaultTo(true); // Default to public for now so mock data shows up
        table.string("reward_amount").nullable();
    });
}
export async function down(knex) {
    await knex.schema.alterTable("leads", (table) => {
        table.dropColumn("reward_amount");
        table.dropColumn("is_public");
    });
}
//# sourceMappingURL=20260103124053_add_public_flag_to_leads.js.map