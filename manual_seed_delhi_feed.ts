import knex from 'knex';
import knexConfig from './knexfile.js';
import dotenv from 'dotenv';

dotenv.config();
const db = knex(knexConfig.development);

async function seedDelhiData() {
    try {
        console.log("Seeding Delhi Police Context Data...");

        // 0. Get Valid Unit
        let unitId = (await db("units").first())?.id;
        if (!unitId) {
            const [newUnit] = await db("units").insert({
                name: "Delhi Police HQ",
                type: "HQ",
                jurisdiction_area: "NCT Delhi"
            }).returning("id");
            unitId = newUnit.id;
        }

        // Clean previous data
        console.log("Cleaning old data...");
        await db.raw('TRUNCATE TABLE leads, media RESTART IDENTITY CASCADE');

        // Ensure Categories Exist
        await db("lead_categories").insert([
            { id: "wanted_person", label: "Wanted Person" },
            { id: "missing_person", label: "Missing Person" },
            { id: "drugs", label: "Drugs" },
            { id: "traffic", label: "Traffic" },
            { id: "cyber_crime", label: "Cyber Crime" },
            { id: "arms_trafficking", label: "Arms Trafficking" },
            { id: "smuggling", label: "Smuggling" },
            { id: "suspicious_activity", label: "Suspicious Activity" },
            { id: "counterfeit_currency", label: "Counterfeit Currency" }
        ]).onConflict("id").ignore();

        // [Wanted Persons Array]...

        // ... [Missing Persons Logic]

        // 4. Insert General Intelligence (Public Appeals)
        console.log("Inserting General Intelligence...");
        const intelList = [
            {
                token: "INT-DL-002",
                title: "APPEAL: Illegal Call Center Bust",
                desc: "Raid conducted on fake tech support center in Rohini. 50 detained. Seeking info on main operator 'Rocky'.",
                category: "cyber_crime",
                loc: "Outer Delhi / Rohini",
                image: "intel_cyber_raid_1768124695071.png"
            },
            {
                token: "INT-DL-003",
                title: "APPEAL: Illegal Arms Factory",
                desc: "Seized country-made pistols and ammunition in Seelampur. Report any suspicious workshops in area.",
                category: "arms_trafficking",
                loc: "North East Delhi / Seelampur",
                image: "intel_illegal_arms_1768124711745.png"
            },
            {
                token: "INT-DL-004",
                title: "ALERT: Gold Smuggling Syndicate",
                desc: "Large seizure of gold bars at IGI Airport. Watch out for carriers offering money to carry parcels.",
                category: "smuggling",
                loc: "Airport / IGI T3",
                image: "intel_gold_seizure_1768124730911.png"
            },
            {
                token: "INT-DL-005",
                title: "HELP IDENTIFY: Suspicious Bag",
                desc: "Unattended bag found near Rajiv Chowk Metro. Bomb squad neutralized it. Identifying suspect from CCTV.",
                category: "suspicious_activity",
                loc: "Central Delhi / Rajiv Chowk",
                image: "intel_suspicious_bag_1768124749902.png"
            },
            {
                token: "INT-DL-006",
                title: "APPEAL: Fake Currency Circulation",
                desc: "Fake ₹500 notes seized in Okhla. Check watermarks carefully. Report bulk exchanges.",
                category: "counterfeit_currency",
                loc: "South East Delhi / Okhla",
                image: "intel_fake_currency_1768124767865.png"
            },
            // GOLDEN RECORD FOR DEMO
            {
                token: "INT-DL-007",
                title: "HAZARD: Suspicious Chemical Transport",
                desc: "Unmarked tanker truck leaking fumes near industrial area. Driver fled when approached. Possible illegal dumping or hazardous transport.",
                category: "suspicious_activity",
                loc: "Okhla Industrial Area Phase III",
                image: "intel_chemical_truck_1768128000000.png",
                details: {
                    confidence: "HIGH",
                    subject_name: "Driver 'Rakesh'",
                    subject_description: "Male, 40s, heavy build, wearing blue mechanic overalls.",
                    vehicle_details: "Red TATA 407 (DL-1L-8899)",
                    observation_time: new Date().toISOString()
                }
            }
        ];

        for (const i of intelList) {
            const [lead] = await db("leads").insert({
                token: i.token,
                title: i.title,
                description: i.desc,
                status: "INFO_SEEKING",
                priority: "HIGH",
                is_public: true,
                incident_time: new Date(),
                category_id: i.category,
                assigned_unit_id: unitId,
                reporter_name: "Crime Branch",
                details: JSON.stringify({
                    location: i.loc,
                    description: i.desc,
                    image: `/uploads/${i.image}`,
                    ...((i as any).details || {}) // Merge extra details if present
                })
            }).returning("id");

            await db("media").insert({
                lead_id: lead.id,
                file_path: `uploads/${i.image}`,
                file_type: "image/png",
                file_hash: "seed_generated_hash"
            });
        }

        // 5. Insert Alert
        console.log("Inserting Alert...");
        await db("leads").insert({
            token: "ALT-DL-001",
            title: "Traffic Advisory: Republic Day Rehearsal",
            description: "Rajpath and connecting India Gate circles closed from 9 AM to 12 PM for parade rehearsal.",
            status: "ALERT",
            priority: "MEDIUM",
            is_public: true,
            incident_time: new Date(),
            category_id: "traffic",
            assigned_unit_id: unitId,
            reporter_name: "Traffic Police",
            details: JSON.stringify({
                severity: "Medium",
                location: "Central Delhi / Rajpath",
                image: `/uploads/alert_traffic_republic_1768121993101.png`
            })
        });

        const wantedList = [
            {
                token: "WNT-DL-001",
                title: "WANTED: 'Vicky Don' - Armed Robbery",
                desc: "Wanted for armed robbery at Karol Bagh Jewelers. Leader of the 'Bike Gang'. Highly dangerous.",
                name: "Vikram Singh",
                alias: "Vicky Don",
                reward: "₹1,00,000",
                charges: ["Armed Robbery", "Attempted Murder", "Arms Act"],
                loc: "North Delhi / Kashmere Gate",
                image_filename: "wanted_vicky_don_1768121890470.png"
            },
            {
                token: "WNT-DL-002",
                title: "WANTED: Sandeep Kumar - Cyber Fraud",
                desc: "Mastermind behind the 'Jamtara Module' operating in Outer Delhi. duped 500+ seniors via KYC scams.",
                name: "Sandeep Kumar",
                alias: "Sandy",
                reward: "₹50,000",
                charges: ["IT Act 66D", "Cheating (420 IPC)", "Identity Theft"],
                loc: "Outer Delhi / Rohini",
                image_filename: "wanted_sandeep_kumar_1768121906952.png"
            },
            {
                token: "WNT-DL-003",
                title: "WANTED: Raju 'Hatoda' - Gangster",
                desc: "Notorious gangster of Seelampur area. Wanted for extortion and contract killing.",
                name: "Rajender Yadav",
                alias: "Raju Hatoda",
                reward: "₹2,50,000",
                charges: ["Murder (302 IPC)", "Extortion (384 IPC)", "MCOCA"],
                loc: "North East Delhi / Seelampur",
                image_filename: "wanted_raju_hatoda_1768121922766.png"
            },
            {
                token: "WNT-DL-004",
                title: "WANTED: Amit Verma - Organ Racket",
                desc: "Illegal kidney transplant surgeon operating from unregistered clinics in South Delhi.",
                name: "Dr. Amit Verma",
                alias: "Doctor",
                reward: "₹2,00,000",
                charges: ["Human Organ Transplant Act", "Culpable Homicide"],
                loc: "South Delhi / Hauz Khas",
                image_filename: "wanted_amit_verma_1768121938513.png"
            },
            {
                token: "WNT-DL-005",
                title: "WANTED: Shabnam - Espionage",
                desc: "Suspected of honey-trapping officials and leaking sensitive data to foreign handlers.",
                name: "Shabnam Khan",
                alias: "Agent X",
                reward: "₹5,00,000",
                charges: ["Official Secrets Act", "Espionage"],
                loc: "Chanakyapuri / NDMC",
                image_filename: "wanted_shabnam_khan_1768121956564.png"
            }
        ];

        // 1. Insert WANTED Persons
        for (const w of wantedList) {
            console.log(`Inserting ${w.name}...`);
            const [lead] = await db("leads").insert({
                token: w.token,
                title: w.title,
                description: w.desc,
                status: "WANTED",
                priority: "CRITICAL",
                is_public: true,
                incident_time: new Date(),
                category_id: "wanted_person",
                assigned_unit_id: unitId,
                // Removed top-level location
                reporter_name: "Special Cell",
                reporter_contact: "OFFICIAL-CHANNEL",
                reward_amount: w.reward,
                reward_status: "ACTIVE",
                upvotes: Math.floor(Math.random() * 500) + 50, // Active engagement
                details: JSON.stringify({
                    name: w.name,
                    alias: w.alias,
                    charges: w.charges,
                    sex: "Male",
                    race: "Asian",
                    // Use local images
                    image: `/uploads/${w.image_filename}`,
                    crime_description: w.desc,
                    location: w.loc // Added here
                })
            }).returning("id");

            // Add Image Media (Local URL)
            await db("media").insert({
                lead_id: lead.id,
                // Prefixing with /uploads/ so the frontend can serve it relative to API root (or absolute via API logic)
                // But our previous fix in leadController adds the host. So we should just store 'uploads/filename.png' or '/uploads/filename.png'
                // The controller fix: if path includes 'uploads/', it splits.
                // Let's store relative path.
                file_path: `uploads/${w.image_filename}`,
                file_type: "image/png",
                file_hash: "seed_generated_hash"
            });
        }

        // 2. Insert Intelligence (Active)
        console.log("Inserting Intelligence...");
        const intel = await db("leads").insert({
            token: "INT-DL-001",
            title: "Intel: Drug Peddling near DU Campus",
            description: "Reports of synthetic drugs being sold behind the bus stop regarding North Campus colleges.",
            status: "SUBMITTED",
            priority: "HIGH",
            is_public: true,
            incident_time: new Date(),
            category_id: "drugs",
            assigned_unit_id: unitId,
            reporter_name: "Student Informer",
            details: JSON.stringify({
                category: "Narcotics",
                location: "North Campus, Delhi University"
            })
        }).returning("id");
        await db("media").insert({
            lead_id: intel[0].id,
            file_path: `uploads/intel_drug_map_1768121972323.png`,
            file_type: "image/png",
            file_hash: "seed_generated_hash"
        });

        // 3. Insert Missing Persons
        const missingPersons = [
            {
                token: "MIS-DL-001",
                title: "MISSING: Rohan Das (10y)",
                desc: "Last seen at Sarojini Nagar Market wearing blue school uniform. Height 4'2\".",
                name: "Rohan Das",
                age: 10,
                loc: "South Delhi / Sarojini Nagar",
                image: "missing_rohan_das_1768123617022.png"
            },
            {
                token: "MIS-DL-002",
                title: "MISSING: Priya Sharma (19y)",
                desc: "Student of IP University, did not return from tuition. Last location Laxmi Nagar.",
                name: "Priya Sharma",
                age: 19,
                loc: "East Delhi / Laxmi Nagar",
                image: "missing_priya_sharma_1768123632227.png"
            },
            {
                token: "MIS-DL-003",
                title: "MISSING: Ram Lal (75y)",
                desc: "Elderly male, suffers from Alzheimer's. Wearing white Kurta. Speaks Hindi only.",
                name: "Ram Lal",
                age: 75,
                loc: "South West Delhi / Dwarka",
                image: "missing_ram_lal_1768123649886.png"
            },
            {
                token: "MIS-DL-004",
                title: "MISSING: Sneha Gupta (24y)",
                desc: "IT professional, missing since 8 PM last night from Noida border transit point.",
                name: "Sneha Gupta",
                age: 24,
                loc: "East Delhi / Mayur Vihar",
                image: "missing_sneha_gupta_1768123665013.png"
            },
            {
                token: "MIS-DL-005",
                title: "MISSING: Ankit Verma (8y)",
                desc: "Playing in neighborhood park, went missing around 5 PM. Wearing tie-dye t-shirt.",
                name: "Ankit Verma",
                age: 8,
                loc: "Outer Delhi / Rohini Sec 3",
                image: "missing_ankit_verma_1768123684520.png"
            }
        ];

        console.log("Inserting Missing Persons...");
        for (const m of missingPersons) {
            const [lead] = await db("leads").insert({
                token: m.token,
                title: m.title,
                description: m.desc,
                status: "MISSING",
                priority: "CRITICAL",
                is_public: true,
                incident_time: new Date(),
                category_id: "missing_person",
                assigned_unit_id: unitId,
                reporter_name: "Family Report",
                details: JSON.stringify({
                    name: m.name,
                    age: m.age,
                    last_seen_location: m.loc,
                    description: m.desc,
                    image: `/uploads/${m.image}`
                })
            }).returning("id");

            await db("media").insert({
                lead_id: lead.id,
                file_path: `uploads/${m.image}`,
                file_type: "image/png",
                file_hash: "seed_generated_hash"
            });
        }




        console.log("SUCCESS: Delhi Police Data Seeded.");

    } catch (e) {
        console.error("ERROR seeding Database:", e);
    } finally {
        await db.destroy();
    }
}

seedDelhiData();
