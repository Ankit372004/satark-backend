export async function up(knex) {
    await knex.schema.alterTable("leads", (table) => {
        table.integer("upvotes").defaultTo(0);
    });
}
export async function down(knex) {
    await knex.schema.alterTable("leads", (table) => {
        table.dropColumn("upvotes");
    });
}
//# sourceMappingURL=20260104214031_add_upvotes_to_leads.js.map