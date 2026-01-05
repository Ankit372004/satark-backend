import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    // 1. Units Table (Hierarchy)
    await knex.schema.createTable("units", (table) => {
        table.uuid("id").primary().defaultTo(knex.fn.uuid());
        table.string("name").notNullable();
        table.enum("type", ["HQ", "RANGE", "DISTRICT", "SUB_DIVISION", "POLICE_STATION", "SPECIAL_UNIT"]).notNullable();
        table.uuid("parent_unit_id").references("id").inTable("units").onDelete("SET NULL");
        table.timestamps(true, true);
    });

    // 2. Users Table (RBAC)
    await knex.schema.createTable("users", (table) => {
        table.uuid("id").primary().defaultTo(knex.fn.uuid());
        table.string("name").notNullable();
        table.string("email").unique().notNullable(); // Named Identity
        table.string("password_hash").notNullable();
        table.enum("role", ["SPL_CP", "JT_CP", "DCP", "ACP", "SHO", "IO", "CONSTABLE", "SPECIAL_UNIT_HEAD"]).notNullable();
        table.uuid("unit_id").references("id").inTable("units"); // Assignment
        table.timestamps(true, true);
    });

    // 3. Leads Table (Appeals/Leads)
    await knex.schema.createTable("leads", (table) => {
        table.uuid("id").primary().defaultTo(knex.fn.uuid());
        table.string("token").unique().notNullable(); // Public Reference Token
        table.string("title");
        table.text("description");
        table.enum("status", ["SUBMITTED", "REVIEWED", "ACTIONED", "CLOSED", "REJECTED"]).defaultTo("SUBMITTED");
        table.enum("priority", ["LOW", "MEDIUM", "HIGH", "CRITICAL"]).defaultTo("MEDIUM");
        table.jsonb("location_data"); // GeoJSON or lat/lng
        table.boolean("is_anonymous").defaultTo(false);
        table.jsonb("contact_info"); // Encrypted PII if not anonymous

        table.uuid("assigned_unit_id").references("id").inTable("units"); // Current Jurisdiction
        table.uuid("assigned_user_id").references("id").inTable("users").nullable(); // Specific IO assignment

        table.timestamps(true, true);
    });

    // 4. Media Table (Evidence)
    await knex.schema.createTable("media", (table) => {
        table.uuid("id").primary().defaultTo(knex.fn.uuid());
        table.uuid("lead_id").references("id").inTable("leads").onDelete("CASCADE");
        table.string("file_path").notNullable();
        table.string("file_type").notNullable(); // MIME type
        table.string("file_hash").notNullable(); // SHA-256
        table.timestamps(true, true);
    });

    // 5. Audit Logs
    await knex.schema.createTable("audit_logs", (table) => {
        table.uuid("id").primary().defaultTo(knex.fn.uuid());
        table.uuid("user_id").references("id").inTable("users");
        table.string("action").notNullable(); // e.g., "VIEW_LEAD", "FORWARD_LEAD"
        table.uuid("target_lead_id").references("id").inTable("leads");
        table.jsonb("metadata"); // Extra details
        table.timestamp("timestamp").defaultTo(knex.fn.now());
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("audit_logs");
    await knex.schema.dropTableIfExists("media");
    await knex.schema.dropTableIfExists("leads");
    await knex.schema.dropTableIfExists("users");
    await knex.schema.dropTableIfExists("units");
}
