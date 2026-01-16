import { Knex } from "knex";
import crypto from 'crypto';

export async function seed(knex: Knex): Promise<void> {
    // 1. Insert Lead
    const leads = await knex("leads").insert({
        token: "MP-2026-301", // Custom Token
        title: "MISSING: MANISHA BALMIKI - Age 17",
        description: "Girl missing from TILAK KA PLOT SURYA VIHAR WALI GALI KAPASHERA NEW DELHI. Wearing blue suit upper and salwar. Last seen on 06/01/2026.",
        status: "MISSING",
        priority: "CRITICAL", // Minor
        is_public: true,
        incident_time: new Date("2026-01-06T00:00:00.000Z"), // Date From
        category_id: "missing",
        assigned_unit_id: "south_west", // Based on district
        location: "Kapashera, South West District, Delhi",
        reporter_name: "ASI BRAHAMA NAND / SHO KAPSHERA",
        reporter_contact: "7065036226",
        source: "POLICE_MANUAL_ENTRY"
    }).returning("id");

    const leadId = leads[0].id;

    // 2. Insert Missing Person Specifics
    await knex("missing_persons").insert({
        lead_id: leadId,
        name: "MANISHA BALMIKI",
        guardian_name: "ARJUN BALMIKI",
        age: 17, // 2026 - 2009
        sex: "Female",
        height: "152 cm", // Storing as string or number depending on schema, usually string is safer for "cm" units
        build: "Normal",
        complexion: "Wheatish",
        face: "Round",
        hair: "Black / Normal",
        dress_description: "SUITE UPPER (BLUE), SALWAR (BLUE)",
        missing_date: new Date("2026-01-06T00:00:00.000Z"),
        missing_location: "TILAK KA PLOT SURYA VIHAR WALI GALI KAPASHERA NEW DELHI",
        police_station: "KAPASHERA",
        fir_number: "35",
        fir_date: new Date("2026-01-09T00:00:00.000Z"), // Reporting Date
        remarks: "ASI BRAHAMA NAND NO. 5978-D. DD No: 110A."
    });

    // 3. Insert Image Media
    await knex("media").insert({
        lead_id: leadId,
        file_path: "manisha_balmiki.jpg", // Relative path in uploads
        file_type: "image/jpeg",
        is_public: true
    });

    console.log("Inserted MISSING PERSON: MANISHA BALMIKI");
};
