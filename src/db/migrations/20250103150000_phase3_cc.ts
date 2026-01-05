import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    // 1. Add Assignment Columns
    await knex.schema.alterTable("leads", (table) => {
        table.uuid("assigned_to_user_id").references("id").inTable("users").nullable(); // Specific IO or Officer
        table.text("assignment_instructions").nullable();
        table.dateTime("assigned_at").nullable();
    });

    // 2. Add ATR (Action Taken Report) Table
    await knex.schema.createTable("action_reports", (table) => {
        table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
        table.uuid("lead_id").references("id").inTable("leads").onDelete("CASCADE");
        table.uuid("submitted_by_user_id").references("id").inTable("users");
        table.enum("ground_reality", ["VERIFIED_TRUE", "FAKE", "DUPLICATE", "INSUFFICIENT_INFO"]).notNullable();
        table.text("detailed_findings").notNullable();
        table.integer("evidence_quality_rating").checkBetween([1, 5]);
        table.boolean("recommended_reward").defaultTo(false);
        table.enum("completion_status", ["UNDER_INQUIRY", "RESOLVED", "CLOSED"]).notNullable();
        table.timestamp("created_at").defaultTo(knex.fn.now());
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable("action_reports");

    await knex.schema.alterTable("leads", (table) => {
        table.dropColumn("assigned_at");
        table.dropColumn("assignment_instructions");
        table.dropColumn("assigned_to_user_id");
    });
}
