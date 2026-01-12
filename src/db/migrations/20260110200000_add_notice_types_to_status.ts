import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    // Drop the existing check constraint
    await knex.raw('ALTER TABLE leads DROP CONSTRAINT IF EXISTS leads_status_check');

    // Alter the status column to allow new values
    // Note: PostgreSQL doesn't support ALTER TYPE for enums directly, so we use a workaround
    await knex.raw(`
        ALTER TABLE leads 
        ALTER COLUMN status TYPE VARCHAR(50)
    `);

    // Add a new check constraint with all notice types
    await knex.raw(`
        ALTER TABLE leads 
        ADD CONSTRAINT leads_status_check 
        CHECK (status IN (
            'SUBMITTED', 
            'REVIEWED', 
            'ACTIONED', 
            'CLOSED', 
            'REJECTED',
            'WANTED',
            'MISSING',
            'ALERT',
            'INFO_SEEKING'
        ))
    `);
}

export async function down(knex: Knex): Promise<void> {
    // Revert to original enum values
    await knex.raw('ALTER TABLE leads DROP CONSTRAINT IF EXISTS leads_status_check');

    await knex.raw(`
        ALTER TABLE leads 
        ADD CONSTRAINT leads_status_check 
        CHECK (status IN ('SUBMITTED', 'REVIEWED', 'ACTIONED', 'CLOSED', 'REJECTED'))
    `);
}
