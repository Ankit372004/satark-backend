import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable('leads', (table) => {
        table.index(['status'], 'idx_leads_status');
        table.index(['priority'], 'idx_leads_priority');
        table.index(['category_id'], 'idx_leads_category');
        table.index(['created_at'], 'idx_leads_created_at'); // Useful for timeline sorting
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable('leads', (table) => {
        table.dropIndex(['status'], 'idx_leads_status');
        table.dropIndex(['priority'], 'idx_leads_priority');
        table.dropIndex(['category_id'], 'idx_leads_category');
        table.dropIndex(['created_at'], 'idx_leads_created_at');
    });
}
