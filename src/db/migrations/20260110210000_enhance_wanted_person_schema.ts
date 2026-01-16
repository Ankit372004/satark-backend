import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    // This migration enhances the details JSONB field structure for WANTED person leads
    // No schema changes needed - we're documenting the enhanced JSONB structure

    console.log(`
    Enhanced WANTED Person Details Schema (JSONB):
    
    Crime & Legal Information:
    - charges: string[] - Array of criminal charges
    - warrant_date: string - Date arrest warrant was issued
    - warrant_court: string - Issuing court name
    - warrant_number: string - Warrant tracking number
    - unlawful_flight_date: string - Federal unlawful flight charge date
    - crime_date: string - Date of alleged crime
    - crime_location: string - Specific location of incident
    
    Enhanced Physical Attributes:
    - race: string - Race/Ethnicity
    - scars_and_marks: string - Detailed description
    - tattoo_descriptions: string[] - Array of tattoo details
    - place_of_birth: string - City, State/Country
    
    Operational Details:
    - field_office: string - Responsible field office
    - ties_locations: string[] - Known locations with ties
    - last_seen_date: string - Last confirmed sighting
    - last_seen_location: string - Location of last sighting
    - armed_and_dangerous: boolean - Danger flag
    - special_cautions: string - Detailed caution text
    
    Note: This migration is informational only. The JSONB field already supports
    these fields without schema changes. Update seed data and forms to use this structure.
    `);
}

export async function down(knex: Knex): Promise<void> {
    // No-op - JSONB structure is flexible
    console.log('No schema changes to revert.');
}
