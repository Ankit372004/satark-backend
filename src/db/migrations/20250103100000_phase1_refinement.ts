import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    // 1. Lead Categories
    await knex.schema.createTable("lead_categories", (table) => {
        table.increments("id").primary();
        table.string("name").unique().notNullable();
        table.integer("priority_weight").defaultTo(1);
    });

    // 2. Refine Units
    await knex.schema.alterTable("units", (table) => {
        table.uuid("district_id").references("id").inTable("units").onDelete("SET NULL");
        // type is already there, but we need to ensure values match if we use check constraints.
        // For now, we assume the string value handling in logic is sufficient.
    });

    // 3. Refine Users
    await knex.schema.alterTable("users", (table) => {
        table.string("username").unique(); // We'll fill this in seed or allow null for existing then update
        table.string("full_name");
        table.string("rank");
    });

    // 4. Refine Leads
    await knex.schema.alterTable("leads", (table) => {
        table.integer("category_id").references("id").inTable("lead_categories");
        table.dateTime("incident_time");
        table.jsonb("details"); // For nested Person/Vehicle forms
        table.text("triage_notes");
        table.enum("triage_action", ["ASSIGN_IO", "FORWARD", "DISCARD"]).nullable();
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable("leads", (table) => {
        table.dropColumn("triage_action");
        table.dropColumn("triage_notes");
        table.dropColumn("details");
        table.dropColumn("incident_time");
        table.dropColumn("category_id");
    });

    await knex.schema.alterTable("users", (table) => {
        table.dropColumn("rank");
        table.dropColumn("full_name");
        table.dropColumn("username");
    });

    await knex.schema.alterTable("units", (table) => {
        table.dropColumn("district_id");
    });

    await knex.schema.dropTable("lead_categories");
}
