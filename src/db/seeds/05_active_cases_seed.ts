
import type { Knex } from "knex";
import crypto from 'crypto';

export async function seed(knex: Knex): Promise<void> {
    // Standard Unit ID (HQ)
    const unitId = "11111111-1111-1111-1111-111111111111";

    const activeCases = [
        {
            id: "a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1",
            token: "WNT-ACT-001",
            title: "WANTED: Vikram 'Shaka' Singh - The Ghost",
            description: "Wanted for multiple high-profile burglaries and organized crime. Highly dangerous. Deep scar on right forearm.",
            status: "WANTED",
            priority: "CRITICAL",
            location_data: JSON.stringify({ lat: 28.55, lng: 77.25, address: "South Delhi" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: "organized",
            is_public: true,
            reward_amount: "₹5,00,000",
            reward_status: "ACTIVE",
            reporter_name: "Special Cell",
            incident_time: new Date(Date.now() - 86400000 * 10),
            details: JSON.stringify({
                name: "Vikram Singh",
                alias: "Shaka / The Ghost",
                dob: "Unknown",
                pob: "Unknown",
                height: "6'0\"",
                weight: "80 kg",
                sex: "Male",
                eyes: "Black",
                hair: "Black",
                scars: "Deep scar on right forearm",
                build: "Athletic",
                complexion: "Fair",
                caution: "Armed and Dangerous",
                remarks: "Master of disguise. Uses multiple identities.",
                risk: "EXTREME",
                charges: ["Organized Crime", "Burglary", "Murder"]
            })
        },
        {
            id: "b2b2b2b2-b2b2-b2b2-b2b2-b2b2b2b2b2b2",
            token: "WNT-ACT-002",
            title: "WANTED: Sandeep Malhotra - Financial Fraud",
            description: "Economic offender involved in ₹200Cr financial fraud. Speaks 4 languages fluently. Last seen in NCR.",
            status: "WANTED",
            priority: "HIGH",
            location_data: JSON.stringify({ lat: 28.61, lng: 77.23, address: "NCR Region" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: "finance",
            is_public: true,
            reward_amount: "₹3,00,000",
            reward_status: "ACTIVE",
            reporter_name: "EOW",
            incident_time: new Date(Date.now() - 86400000 * 20),
            details: JSON.stringify({
                name: "Sandeep Malhotra",
                alias: "Fin-Wizard",
                dob: "12/05/1980",
                pob: "Mumbai",
                height: "5'8\"",
                weight: "75 kg",
                sex: "Male",
                eyes: "Brown",
                hair: "Balding",
                build: "Medium",
                complexion: "Wheatish",
                remarks: "Sophisticated operator. Uses crypto channels.",
                risk: "HIGH",
                charges: ["Fraud", "Money Laundering"]
            })
        },
        {
            id: "c3c3c3c3-c3c3-c3c3-c3c3-c3c3c3c3c3c3",
            token: "WNT-ACT-003",
            title: "WANTED: Rocky 'Binder' - The Bull",
            description: "Known for extortion and assault. Last seen traveling in a black modified SUV near GT Road.",
            status: "WANTED",
            priority: "CRITICAL",
            location_data: JSON.stringify({ lat: 28.70, lng: 77.15, address: "GT Road" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: "organized",
            is_public: true,
            reward_amount: "₹2,00,000",
            reward_status: "ACTIVE",
            reporter_name: "Crime Branch",
            incident_time: new Date(Date.now() - 86400000 * 5),
            details: JSON.stringify({
                name: "Rocky Binder",
                alias: "The Bull",
                dob: "1995",
                pob: "Haryana",
                height: "6'2\"",
                weight: "95 kg",
                sex: "Male",
                eyes: "Black",
                hair: "Short",
                build: "Check", // Muscular
                complexion: "Wheatish",
                caution: "Violent tendencies.",
                remarks: "Travels with armed bodyguards.",
                risk: "EXTREME",
                charges: ["Extortion", "Assault"]
            })
        },
        {
            id: "d4d4d4d4-d4d4-d4d4-d4d4-d4d4d4d4d4d4",
            token: "WNT-ACT-004",
            title: "WANTED: Anonymous Cyber Hive - Operator-0",
            description: "Targeting governmental portals for data exfiltration. Information leading to physical location needed.",
            status: "WANTED",
            priority: "HIGH",
            location_data: JSON.stringify({ lat: 28.00, lng: 77.00, address: "Unknown / Digital" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: "cyber",
            is_public: true,
            reward_amount: "₹1,50,000",
            reward_status: "ACTIVE",
            reporter_name: "Cyber Cell",
            incident_time: new Date(Date.now() - 86400000 * 2),
            details: JSON.stringify({
                name: "Unknown (Operator-0)",
                alias: "Anonymous Cyber Hive",
                sex: "Unknown",
                remarks: "Highly sophisticated cyber group.",
                risk: "HIGH",
                charges: ["Cyber Terrorism", "Data Breach"]
            })
        }
    ];

    // Insert only if not exist
    for (const lead of activeCases) {
        const exists = await knex("leads").where({ id: lead.id }).first();
        if (!exists) {
            // Fix incident_time string conversion
            await knex("leads").insert({
                ...lead,
                incident_time: lead.incident_time.toISOString()
            });

            // Insert matching record into specific tables to support DetailCanvas fetching
            await knex("wanted_persons").insert({
                lead_id: lead.id,
                charges: JSON.parse(lead.details).charges || [],
                remarks: JSON.parse(lead.details).remarks,
                risk: JSON.parse(lead.details).risk || 'HIGH',
                warrant_number: 'PENDING',
                sex: JSON.parse(lead.details).sex,
                crime_description: lead.description
            });

            // Add Media - Using placeholder URLs for now or reusing seed assets
            await knex("media").insert({
                id: crypto.randomUUID(),
                lead_id: lead.id,
                file_path: lead.id === 'a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1' ? "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&h=400&fit=crop" :
                    lead.id === 'b2b2b2b2-b2b2-b2b2-b2b2-b2b2b2b2b2b2' ? "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=400&h=400&fit=crop" :
                        lead.id === 'c3c3c3c3-c3c3-c3c3-c3c3-c3c3c3c3c3c3' ? "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=400&h=400&fit=crop" :
                            "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=400&h=400&fit=crop",
                file_type: "IMAGE",
                file_hash: "seed_hash_" + lead.id
            });
        }
    }
}
