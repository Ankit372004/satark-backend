import type { Knex } from "knex";
import crypto from 'crypto';

export async function seed(knex: Knex): Promise<void> {
    const unit = await knex("units").where({ type: 'POLICE_STATION' }).first();
    const unitId = unit ? unit.id : "11111111-1111-1111-1111-111111111111"; // Fallback to HQ

    // Clear existing data to avoid duplicates/conflicts during re-seed
    await knex("media").del();
    await knex("wanted_persons").del(); // Clear this if it exists
    await knex("leads").del();

    const leads = [
        // 1. WANTED PERSON - High Profile
        {
            id: crypto.randomUUID(),
            token: "dl-want-2026-001",
            title: "WANTED: Vikram 'Vicky' Singh - Armed Robbery & Murder",
            description: "Prime suspect in the Karol Bagh Jewelers Heist. Seeking immediate public assistance. Armed and dangerous.",
            status: "WANTED",
            priority: "CRITICAL",
            location_data: JSON.stringify({ lat: 28.6664, lng: 77.2332, address: "Kashmere Gate / Civil Lines, Delhi" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: "organized",
            is_public: true,
            reward_amount: "₹2,50,000",
            reward_status: "ACTIVE",
            reporter_name: "Crime Branch - Delhi Police",
            incident_time: new Date(Date.now() - 86400000 * 2),
            details: JSON.stringify({
                name: "Vikram Singh",
                alias: "Vicky Don",
                dob: "15/08/1988",
                pob: "Najafgarh, Delhi",
                height: "5'11\"",
                weight: "85 kg",
                sex: "Male",
                eyes: "Black, Intense",
                hair: "Short, Black",
                scars: "Deep cut mark on left cheek, Tattoo on right forearm",
                build: "Athletic/Muscular",
                complexion: "Wheatish",
                caution: "Suspect is known to carry 9mm automatic firearms. Do not approach. Call 100 or 112 immediately upon sighting.",
                remarks: "Linked to the 'Neeraj Bawana' gang. Last spotted near ISBT Kashmere Gate boarding a black SUV.",
                risk: "EXTREME",
                charges: ["Murder (Sec 302 IPC)", "Armed Robbery (Sec 392 IPC)", "MCOCA Act"]
            })
        },
        // 1.B WANTED - Street Level
        {
            id: crypto.randomUUID(),
            token: "WNT-2026-004",
            title: "WANTED: 'Chotu' - Reckless Street Criminal",
            description: "Wanted for a series of chain snatchings and stabbings in the West Delhi area. Highly aggressive and unpredictable.",
            status: "WANTED",
            priority: "HIGH",
            location_data: JSON.stringify({ lat: 28.6365, lng: 77.0915, address: "Janakpuri / Tilak Nagar" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: "other",
            is_public: true,
            reward_amount: "₹25,000",
            reward_status: "ACTIVE",
            reporter_name: "Local Police",
            incident_time: new Date(Date.now() - 86400000 * 1),
            details: JSON.stringify({
                name: "Amit 'Chotu'",
                alias: "Blade",
                dob: "Unknown (Approx 22 yrs)",
                pob: "JJ Colony",
                height: "5'6\"",
                weight: "60 kg",
                sex: "Male",
                eyes: "Black",
                hair: "Spiky, Dyed",
                scars: "Neck Tattoos",
                build: "Lean",
                complexion: "Wheatish",
                caution: "Carries a switchblade. Has attacked police personnel before.",
                remarks: "Drug addict. Desperate for cash.",
                risk: "HIGH"
            })
        },
        // 2. MISSING PERSON
        {
            id: crypto.randomUUID(),
            token: "MSN-2026-005",
            title: "MISSING: Child 'Priya' from Public Park",
            description: "8-year-old girl missing since yesterday evening. Wearing yellow frock. Parents are distraught.",
            status: "MISSING",
            priority: "CRITICAL",
            location_data: JSON.stringify({ lat: 28.5244, lng: 77.1855, address: "Mehrauli" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: "kidnapping",
            is_public: true,
            reward_amount: "₹50,000",
            reward_status: "ACTIVE",
            reporter_name: "Parent",
            incident_time: new Date(Date.now() - 3600000 * 5),
            details: JSON.stringify({
                name: "Priya Sharma",
                age: "8",
                height: "3'5\"",
                complexion: "Fair",
                hair: "Long, Braided",
                last_seen_wearing: "Yellow Frock with white flowers, pink sandals",
                remarks: "Shy child. Responds to name 'Pihu'."
            })
        },
        // 3. PUBLIC SAFETY ALERT
        {
            id: crypto.randomUUID(),
            token: "ALT-2026-006",
            title: "ALERT: Traffic Diversion at ITO",
            description: "Major waterlogging at ITO intersection causing massive jam. Avoid route for next 4 hours.",
            status: "ALERT",
            priority: "MEDIUM",
            location_data: JSON.stringify({ lat: 28.6289, lng: 77.2415, address: "ITO Intersection" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: "other",
            is_public: true,
            reward_amount: null,
            reward_status: "NONE",
            reporter_name: "Traffic Control",
            incident_time: new Date(),
            details: JSON.stringify({
                type: "TRAFFIC_ADVISORY",
                affected_areas: ["ITO", "Tilak Marg"],
                duration: "4 Hours"
            })
        },
        // 4. SEEKING INFO
        {
            id: crypto.randomUUID(),
            token: "INFO-2026-007",
            title: "SEEKING INFO: Hit and Run at Rajpath",
            description: "Seeking information about a hit-and-run incident that occurred on January 8th at 11:30 PM near India Gate. White sedan, possibly Honda City, with Delhi registration.",
            status: "INFO_SEEKING",
            priority: "HIGH",
            location_data: JSON.stringify({ lat: 28.6139, lng: 77.2090, address: "Rajpath, India Gate" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: "other",
            is_public: true,
            reward_amount: "₹25,000",
            reward_status: "ACTIVE",
            reporter_name: "Traffic Police",
            incident_time: new Date(Date.now() - 86400000),
            details: JSON.stringify({
                incident_title: "Hit and Run - India Gate",
                incident_description: "Victim was crossing Rajpath when struck by a white sedan traveling at high speed. Vehicle fled towards CP. Partial plate: DL-3C-XX-1234",
                incident_date: new Date(Date.now() - 86400000).toISOString(),
                incident_location: "Rajpath, near India Gate",
                information_sought: "Any witness or CCTV footage showing the white Honda City sedan. Partial registration DL-3C. Driver description: Male, 30-40 years, wearing dark clothing.",
                contact_info: "Contact SHO Tilak Marg at 9876543210 or email tips@delhipolice.gov.in"
            })
        },
        // 5. INTEL
        {
            id: crypto.randomUUID(),
            token: "INT-2026-008",
            title: "Suspicious Activity: Abandoned Bag at Metro Station",
            description: "Unattended black backpack found on Platform 3 of Rajiv Chowk Metro Station. Bomb squad deployed. Area evacuated as precaution.",
            status: "SUBMITTED",
            priority: "CRITICAL",
            location_data: JSON.stringify({ lat: 28.6328, lng: 77.2197, address: "Rajiv Chowk Metro Station" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: "terrorism",
            is_public: true,
            reward_amount: null,
            reward_status: "NONE",
            reporter_name: "DMRC Security",
            incident_time: new Date(Date.now() - 3600000),
            details: JSON.stringify({
                title: "Suspicious Abandoned Bag - Metro Security Alert",
                category: "Public Safety",
                priority: "CRITICAL",
                description: "Black backpack approximately 15x10 inches found unattended on Platform 3 at 6:45 PM. Initial scan shows dense objects. Bomb disposal team en route. Station partially evacuated. Estimated 500 passengers affected.",
                location: "Rajiv Chowk Metro Station, Platform 3, Blue Line",
                subject_name: "Unknown",
                subject_description: "CCTV shows male subject, approximately 25-30 years, wearing blue jeans and black hoodie, placed bag and exited quickly via southern exit at 6:42 PM",
                remarks: "High alert maintained. Coordinating with NSG. Metro services on Blue Line delayed by 20 minutes.",
                is_public: true
            })
        }
    ];

    await knex("leads").insert(leads.map(lead => ({
        ...lead,
        incident_time: lead.incident_time.toISOString() // Ensure date format
    })));

    // Link Media
    const mediaInserts = [];

    // Vicky (Wanted)
    mediaInserts.push({
        id: crypto.randomUUID(),
        lead_id: leads[0]!.id,
        file_path: "/assets/seed/wanted.png",
        file_type: "image/png",
        file_hash: "seed_hash_wanted"
    });

    // Chotu (Wanted Street)
    mediaInserts.push({
        id: crypto.randomUUID(),
        lead_id: leads[1]!.id,
        file_path: "/assets/delhi-police-logo.png",
        file_type: "image/png",
        file_hash: "seed_hash_logo"
    });

    // Priya (Missing)
    mediaInserts.push({
        id: crypto.randomUUID(),
        lead_id: leads[2]!.id,
        file_path: "/assets/seed/missing.png",
        file_type: "image/png",
        file_hash: "seed_hash_missing"
    });

    // Alert (Traffic) - No media, or logo
    mediaInserts.push({
        id: crypto.randomUUID(),
        lead_id: leads[3]!.id,
        file_path: "/assets/delhi-police-logo.png",
        file_type: "image/png",
        file_hash: "seed_hash_logo_2"
    });

    // Intel (Evidence)
    mediaInserts.push({
        id: crypto.randomUUID(),
        lead_id: leads[5]!.id, // Index 5 is Intel
        file_path: "/assets/seed/evidence.png",
        file_type: "image/png",
        file_hash: "seed_hash_evidence"
    });

    await knex("media").insert(mediaInserts);
}
