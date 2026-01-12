
import type { Knex } from "knex";
import crypto from 'crypto';

export async function seed(knex: Knex): Promise<void> {
    // 1. Clear existing data to ensure a clean slate (optional, but requested "remove all old data")
    // Be careful with foreign keys. 
    await knex("media").del();
    await knex("wanted_persons").del();
    await knex("missing_persons").del();
    await knex("leads").del();

    const unitId = "11111111-1111-1111-1111-111111111111"; // Should exist from previous seeds

    const leads = [
        // 1. WANTED PERSON (Red/Critical)
        {
            id: "11111111-aaaa-aaaa-aaaa-111111111111",
            token: "WNT-001",
            title: "WANTED: Vikram 'Shaka' Singh",
            description: "Wanted for multiple charges of organized crime and grand larceny. Subject is armed and dangerous. Last seen operating in South Delhi sector.",
            status: "WANTED",
            priority: "CRITICAL",
            notice_type: "wanted_person",
            category_id: "organized", // Matches 'organized' from constants
            location_data: JSON.stringify({ lat: 28.55, lng: 77.25, address: "South Delhi, India" }),
            incident_time: new Date().toISOString(),
            assigned_unit_id: unitId,
            is_public: true,
            reward_amount: "₹5,00,000",
            // image_url removed - handled by media table
            details: JSON.stringify({
                name: "Vikram Singh",
                alias: "Shaka",
                risk: "EXTREME",
                charges: ["Organized Crime", "Murder", "Arm Act"],
                caution: "Armed & Dangerous",
                sex: "Male",
                height: "6'0\"",
                build: "Athletic",
                remarks: "Leader of the 'Kala Jathedi' remnant faction."
            })
        },
        // 2. MISSING PERSON (Yellow/Warning)
        {
            id: "22222222-bbbb-bbbb-bbbb-222222222222",
            token: "MIS-002",
            title: "MISSING: Priya Sharma (Age 8)",
            description: "Child went missing from her school bus stop. Wearing blue school uniform. Urgent appeal for information.",
            status: "MISSING",
            priority: "HIGH",
            notice_type: "missing_person",
            category_id: "missing",
            location_data: JSON.stringify({ lat: 28.61, lng: 77.23, address: "Connaught Place, Delhi" }),
            incident_time: new Date().toISOString(),
            assigned_unit_id: unitId,
            is_public: true,
            reward_amount: null,
            // image_url removed
            details: JSON.stringify({
                name: "Priya Sharma",
                age: "8",
                sex: "Female",
                missing_date: "10/01/2026",
                missing_time: "14:30",
                missing_from: "Near St. Mary's School Bus Stop, Connaught Place",
                missing_location: "Connaught Place, Inner Circle",
                guardian_name: "Rahul Sharma",
                relationship_to_guardian: "Father",
                guardian_contact: "+91-9876543210",
                dress_description: "Wearing blue school uniform skirt (St. Mary's), white shirt with school logo, black shoes, and white socks.",
                complexion: "Fair",
                height: "3'8\"",
                weight: "28 kg",
                build: "Slim",
                hair: "Long Black (Braided)",
                eyes: "Dark Brown",
                face_shape: "Round",
                district: "New Delhi",
                police_station: "Connaught Place",
                fir_number: "FIR-2026/0045",
                fir_date: "10/01/2026",
                category: "Kidnapping / Missing Child",
                belongings: "Carrying a pink 'Barbie' school bag and a water bottle.",
                identifying_marks: "Small mole on right chin. Birthmark on left arm.",
                description: "Child went missing while waiting for her father at the bus stop. Witnesses saw a white van in the vicinity."
            })
        },
        // 3. PUBLIC ALERT (Orange/Alert)
        {
            id: "33333333-cccc-cccc-cccc-333333333333",
            token: "ALT-003",
            title: "ALERT: Toxic Gas Leak in Okhla Ind. Area",
            description: "Major chemical leakage reported at Factory Block C. Residents advised to keep windows closed and avoid the area. Emergency teams dispatched.",
            status: "ALERT",
            priority: "CRITICAL",
            notice_type: "public_alert",
            category_id: "environment", // Changed from 'public_safety' to 'environment'
            location_data: JSON.stringify({ lat: 28.53, lng: 77.26, address: "Okhla Industrial Area, Phase III" }),
            incident_time: new Date().toISOString(),
            assigned_unit_id: unitId,
            is_public: true,
            reward_amount: null,
            // image_url removed
            details: JSON.stringify({
                severity: "Critical",
                hazard_type: "Chemical",
                instructions: "Evacuate 500m radius. Do not use open flames."
            })
        },
        // 4. SEEKING INFO (Blue/Blue Corner)
        {
            id: "44444444-dddd-dddd-dddd-444444444444",
            token: "SEEK-004",
            title: "INFORMATION SOUGHT: Hit & Run Vehicle",
            description: "Police seeking dashcam footage regarding a Black SUV involved in a hit-and-run incident last night. Vehicle has damaged front bumper.",
            status: "INFO_SEEKING",
            priority: "HIGH",
            notice_type: "seeking_info",
            category_id: "traffic",
            location_data: JSON.stringify({ lat: 28.57, lng: 77.32, address: "DND Flyway" }),
            incident_time: new Date().toISOString(),
            assigned_unit_id: unitId,
            is_public: true,
            reward_amount: "₹10,000",
            // image_url removed
            details: JSON.stringify({
                vehicle_type: "SUV",
                color: "Black",
                damage: "Front Bumper",
                incident_type: "Hit and Run"
            })
        },
        // 5. GENERAL INTEL (Standard/Grey)
        {
            id: "55555555-eeee-eeee-eeee-555555555555",
            token: "INT-005",
            title: "Intel Report: Unverified Drone Activity",
            description: "Multiple reports of unauthorized drone activity observed near government complex at 0300 hours.",
            status: "SUBMITTED",
            priority: "MEDIUM",
            notice_type: "general_intel",
            category_id: "terrorism",
            location_data: JSON.stringify({ lat: 28.60, lng: 77.20, address: "Central Secretariat" }),
            incident_time: new Date().toISOString(),
            assigned_unit_id: unitId,
            is_public: true,
            reward_amount: null,
            // image_url removed
            details: JSON.stringify({
                source: "Citizen Report",
                reliability: "Unverified",
                observation_count: 3
            })
        }
    ];

    // Insert Leads
    await knex("leads").insert(leads);

    // Populate Specialized Tables for DetailCanvas compatibility
    await knex("wanted_persons").insert({
        lead_id: leads[0]!.id,
        charges: JSON.parse(leads[0]!.details).charges,
        remarks: JSON.parse(leads[0]!.details).remarks,
        // risk removed
        warrant_number: 'PENDING',
        sex: JSON.parse(leads[0]!.details).sex,
        crime_description: leads[0]!.description
    });

    await knex("missing_persons").insert({
        lead_id: leads[1]!.id,
        name: JSON.parse(leads[1]!.details).name,
        age: JSON.parse(leads[1]!.details).age,
        sex: JSON.parse(leads[1]!.details).sex,
        guardian_name: JSON.parse(leads[1]!.details).guardian_name,
        missing_date: JSON.parse(leads[1]!.details).missing_date,
        // missing_from removed
        // contact_phone removed
    });

    // Add media entries for each (using the image_url)
    // Add media entries for each (using the hardcoded URLs)
    const mediaEntries = [
        {
            id: crypto.randomUUID(),
            lead_id: leads[0]!.id,
            file_path: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&h=400&fit=crop",
            file_type: "IMAGE",
            file_hash: "hash_" + leads[0]!.id
        },
        {
            id: crypto.randomUUID(),
            lead_id: leads[1]!.id,
            file_path: "https://images.unsplash.com/photo-1517022812141-23620dba5c1e?q=80&w=400&h=400&fit=crop",
            file_type: "IMAGE",
            file_hash: "hash_" + leads[1]!.id
        }
    ];
    await knex("media").insert(mediaEntries);
}
