import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    // 1. Create wanted_persons table
    const hasWanted = await knex.schema.hasTable('wanted_persons');
    if (!hasWanted) {
        await knex.schema.createTable('wanted_persons', (table) => {
            table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
            table.uuid('lead_id').notNullable().references('id').inTable('leads').onDelete('CASCADE');

            // Physical Description
            table.string('sex');
            table.string('race');
            table.string('height');
            table.string('weight');
            table.string('hair');
            table.string('eyes');
            table.string('build');
            table.string('complexion');
            table.string('nationality');
            table.string('pob'); // place of birth

            // Crime & Legal
            table.date('crime_date');
            table.text('crime_location');
            table.text('crime_description');
            table.specificType('charges', 'text[]'); // Array of strings for charges
            table.string('warrant_number');
            table.date('warrant_date');
            table.string('warrant_court');

            // Operational
            table.boolean('armed_and_dangerous').defaultTo(false);
            table.text('caution');
            table.text('remarks');
            table.specificType('scars_marks', 'text[]'); // Array of consolidated scars/marks
            table.specificType('possible_locations', 'text[]'); // Array of known locations

            table.timestamps(true, true);
        });
    }

    // 2. Create missing_persons table
    const hasMissing = await knex.schema.hasTable('missing_persons');
    if (!hasMissing) {
        await knex.schema.createTable('missing_persons', (table) => {
            table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
            table.uuid('lead_id').notNullable().references('id').inTable('leads').onDelete('CASCADE');

            // Identity
            table.string('name').notNullable();
            table.string('guardian_name');
            table.string('relationship_to_guardian');
            table.integer('age');
            table.date('dob');
            table.string('sex');

            // Missing Incident
            table.date('missing_date');
            table.string('missing_time');
            table.text('missing_location'); // specific address
            table.text('missing_district');
            table.text('police_station');
            table.string('fir_number');
            table.date('fir_date');

            // Physical & Dress
            table.string('height');
            table.string('build');
            table.string('complexion');
            table.string('hair');
            table.text('dress_description');
            table.text('belongings');
            table.text('identifying_marks');

            table.timestamps(true, true);
        });
    }

    // 3. Create public_alerts table (optional but good for structure)
    const hasAlerts = await knex.schema.hasTable('public_alerts');
    if (!hasAlerts) {
        await knex.schema.createTable('public_alerts', (table) => {
            table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
            table.uuid('lead_id').notNullable().references('id').inTable('leads').onDelete('CASCADE');
            table.string('severity').defaultTo('HIGH'); // CRITICAL, HIGH, MEDIUM
            table.text('affected_zones'); // Could be JSON or text
            table.text('instructions');
            table.timestamps(true, true);
        });
    }
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists('public_alerts');
    await knex.schema.dropTableIfExists('missing_persons');
    await knex.schema.dropTableIfExists('wanted_persons');
}
