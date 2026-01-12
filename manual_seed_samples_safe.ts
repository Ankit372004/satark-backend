import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();
const db = knex(knexConfig.development);

async function seedSafe() {
    try {
        console.log("Seeding Samples (Safe Mode)...");

        let unitId = (await db("units").first())?.id;
        if (!unitId) {
            const [newUnit] = await db("units").insert({
                name: "Central HQ",
                type: "HQ",
                jurisdiction_area: "Delhi"
            }).returning("id");
            unitId = newUnit.id;
        }

        // --- 1. WANTED PERSON (Vicky) ---
        // Put ALL display data in 'details' JSON so Feed sees it.
        const [wantedLead] = await db("leads").insert({
            token: "WNT-2026-X01",
            title: "WANTED: 'Vicky' - Armed Robbery Suspect",
            description: "Prime suspect in the Karol Bagh jewelry heist. Armed and dangerous. Last seen near ISBT Kashmere Gate.",
            status: "WANTED",
            priority: "CRITICAL",
            is_public: true,
            incident_time: new Date(),
            category_id: "wanted_person",
            assigned_unit_id: unitId,
            location: "Kashmere Gate, North Delhi",
            reporter_name: "Inspector R. Singh",
            reporter_contact: "OFFICIAL-CHANNEL",
            details: JSON.stringify({
                name: "Vicky",
                aliases: "Vikram",
                charges: ["Armed Robbery", "Attempted Murder"],
                warrant_number: "NBW-2025-889",
                warrant_date: "2025-12-15",
                sex: "Male",
                hair: "Short, Black",
                build: "Athletic",
                complexion: "Wheatish",
                remarks: "Highly aggressive. Do not approach alone.",
                armed_and_dangerous: true,
                crime_description: "Prime suspect in the Karol Bagh jewelry heist."
            })
        }).returning("id");

        // Minimal Side Table (Optional, ignoring errors if needed but let's try strict minimal)
        try {
            await db("wanted_persons").insert({
                lead_id: wantedLead.id,
                sex: "Male",
                charges: ["Armed Robbery"], // Array
                armed_and_dangerous: true
            });
        } catch (err) {
            console.warn("Skipping side-table insert for Wanted (Schema mismatch likely):", err.message);
        }


        // --- 2. GENERAL INTELLIGENCE ---
        await db("leads").insert({
            token: "INT-2026-Y99",
            title: "Suspicious Unattended Bag at Rajiv Chowk",
            description: "Black duffel bag observed near Gate 4 exit for over 45 minutes. No owner visible.",
            status: "SUBMITTED",
            priority: "HIGH",
            is_public: true,
            incident_time: new Date(),
            category_id: "security",
            assigned_unit_id: unitId,
            location: "Rajiv Chowk Metro Station",
            reporter_name: "Anonymous Citizen",
            details: JSON.stringify({
                category: "Security",
                subject_description: "N/A",
                observation_time: new Date().toISOString()
            })
        });

        // --- 3. PUBLIC ALERT ---
        await db("leads").insert({
            token: "ALT-2026-Z55",
            title: "Traffic Alert: ITO Protest",
            description: "Heavy congestion due to ongoing protests at ITO crossing. avoid the route for next 2 hours.",
            status: "ALERT",
            priority: "MEDIUM",
            is_public: true,
            incident_time: new Date(),
            category_id: "traffic",
            assigned_unit_id: unitId,
            location: "ITO, Central Delhi",
            reporter_name: "Traffic Control Room",
            details: JSON.stringify({
                severity: "Medium",
                affected_zones: "ITO, Mandi House"
            })
        });

        console.log("SUCCESS: All Safe Samples seeded.");

    } catch (e) {
        console.error("ERROR seeding Database:", e);
    } finally {
        await db.destroy();
    }
}

seedSafe();
