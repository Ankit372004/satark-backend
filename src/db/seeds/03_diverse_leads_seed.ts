import type { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
    // 1. Ensure Categories exist (Schema adapted for String IDs)
    const categories = [
        { id: "traffic", label: "Traffic Advisory", priority_weight: 1 },
        { id: "sos", label: "SOS / Emergency", priority_weight: 5 },
        { id: "terrorism", label: "Terrorism / Threats", priority_weight: 5 },
        { id: "drugs", label: "Drug Rackets", priority_weight: 4 },
        { id: "laundering", label: "Money Laundering", priority_weight: 3 },
        { id: "corruption", label: "Corruption", priority_weight: 4 },
        { id: "trafficking", label: "Human Trafficking", priority_weight: 5 },
        { id: "cyber", label: "Cyber Crime", priority_weight: 2 },
        { id: "organized", label: "Organized Crime", priority_weight: 4 },
        { id: "missing", label: "Missing Persons", priority_weight: 4 },
        { id: "reward", label: "Reward Eligible", priority_weight: 3 },
        { id: "hotspots", label: "Hotspots", priority_weight: 2 },
        { id: "narcotics", label: "Narcotics / Drug Peddling", priority_weight: 4 },
        { id: "phishing", label: "Cyber Crime / Phishing", priority_weight: 2 },
        { id: "theft", label: "Theft / Burglary", priority_weight: 1 },
        { id: "assault", label: "Assault / Violence", priority_weight: 3 },
        { id: "arms", label: "Illegal Arms / Firework", priority_weight: 4 },
        { id: "gangs", label: "Organized Crime / Gangs", priority_weight: 4 },
        { id: "nuisance", label: "Public Nuisance", priority_weight: 1 },
        { id: "land_grabbing", label: "Land Grabbing", priority_weight: 3 },
        { id: "fraud", label: "Financial Fraud / Ponzi", priority_weight: 2 },
        { id: "gambling", label: "Gambling / Illegal Betting", priority_weight: 2 },
        { id: "women_safety", label: "Women Safety / Harassment", priority_weight: 4 },
        { id: "child_safety", label: "Child Safety / Labor", priority_weight: 4 },
        { id: "environment", label: "Environmental / Pollution", priority_weight: 1 },
        { id: "liquor", label: "Liquor Smuggling", priority_weight: 2 },
        { id: "cattle", label: "Cattle Smuggling", priority_weight: 2 },
        { id: "extortion", label: "Extortion / Protection Money", priority_weight: 4 },
        { id: "wanted", label: "Wanted Criminal Spotted", priority_weight: 5 }
    ];

    for (const cat of categories) {
        // Use ON CONFLICT (id) DO UPDATE SET label = ...
        await knex("lead_categories").insert(cat).onConflict("id").merge();
    }

    // Helper to find ID by Label (or just use the ID if we know it, but for existing code compatibility)
    const getCatId = (label: string) => categories.find(c => c.label === label)?.id;

    // 2. Get a valid unit (PS Chanakyapuri or any)
    const unit = await knex("units").where({ type: 'POLICE_STATION' }).first();
    const unitId = unit ? unit.id : null;

    // 3. Create 20+ Diverse Leads
    const leadsData = [
        {
            token: "INT-2026-001",
            title: "Suspicious Activity Near Metro Station",
            description: "Group of individuals seen monitoring commuters near exit 3. Possible pickpocketing ring operating during peak hours.",
            status: "SUBMITTED",
            priority: "MEDIUM",
            location_data: JSON.stringify({ lat: 28.6139, lng: 77.2090, address: "Rajiv Chowk Metro Station" }),
            is_anonymous: true,
            assigned_unit_id: unitId,
            category_id: getCatId("Theft / Burglary"),
            is_public: true,
            reward_amount: null
        },
        {
            token: "INT-2026-002",
            title: "Large Reward: Most Wanted Gangster 'Rocky' Spotted",
            description: "An individual matching the description of 'Rocky' seen at a local dhaba. He had a deep scar on his left cheek.",
            status: "REVIEWED",
            priority: "CRITICAL",
            location_data: JSON.stringify({ lat: 28.7041, lng: 77.1025, address: "GT Road, near Rohini" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: getCatId("Wanted Criminal Spotted"),
            is_public: true,
            reward_amount: "₹2,00,000",
            details: JSON.stringify({
                name: "Rocky 'The Rock' Sharma",
                alias: "Rocky, R-Man, Stone",
                dob: "15/08/1985",
                place_of_birth: "Najafgarh, Delhi, India",
                nationality: "Indian",
                race_ethnicity: "Asian / Indian",
                sex: "Male",
                height: "6'2\"",
                weight: "95 kg",
                build: "Muscular",
                complexion: "Wheatish",
                hair: "Short, Black",
                eyes: "Dark Brown",
                scars_marks: "Deep laceration scar on left cheek (approx 3 inches). Burn mark on right forearm.",
                tattoos: "Cobra tattoo on left bicep. 'Mom' written on right wrist.",
                crime_category: "Organized Crime / Murder",
                crime_date: "12/12/2025",
                crime_location: "GT Karnal Road, Near Alipur",
                charges: ["IPC 302 (Murder)", "IPC 307 (Attempt to Murder)", "MCOCA Act", "Arms Act Section 25"],
                crime_narrative: "Subject is wanted in connection with the double homicide of rival gang members on GT Karnal Road. He is believed to be the leader of the 'Neeraj Gang' active in North Delhi. Subject is known to use high-end SUVs for transport.",
                warrant_number: "NBW-2025-8821",
                warrant_date: "10/01/2026",
                issuing_court: "Rohini District Court",
                unlawful_flight_date: "15/01/2026",
                armed_and_dangerous: true,
                brief_caution: "ARMED AND DANGEROUS",
                operational_warnings: "Subject is known to carry automatic weapons. Has a history of violent resistance during arrest. Do not approach without SWAT backup.",
                field_office: "Special Cell, Northern Range",
                last_seen_date: "11/01/2026",
                last_seen_location: "Spotted near Karnal Bypass toll plaza in a black Fortuner.",
                known_ties: "Sonepat (Haryana), Dubai (UAE), West Delhi",
                background_remarks: "Former state-level wrestler turned gangster. Maintains deep ties with interstate criminals in Haryana and UP. Intelligence suggests he is trying to flee the country using a fake passport.",
                bounty_amount: "₹2,00,000"
            })
        },
        {
            token: "INT-2026-003",
            title: "Missing Child: 8-year-old Girl",
            description: "Last seen wearing a yellow frock near the public park at 4 PM yesterday. Name: Priya.",
            status: "ACTIONED",
            priority: "CRITICAL",
            location_data: JSON.stringify({ lat: 28.5244, lng: 77.1855, address: "Mehrauli Public Park" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: getCatId("Missing Person"),
            is_public: true,
            reward_amount: "₹50,000"
        },
        {
            token: "INT-2026-004",
            title: "Bulk Drug Supply Information",
            description: "Shipment of suspected synthetic drugs expected at a warehouse in the industrial area tonight.",
            status: "SUBMITTED",
            priority: "HIGH",
            location_data: JSON.stringify({ lat: 28.6508, lng: 77.3000, address: "Okhla Industrial Area Phase III" }),
            is_anonymous: true,
            assigned_unit_id: unitId,
            category_id: getCatId("Narcotics / Drug Peddling"),
            is_public: false,
            reward_amount: "₹75,000"
        },
        {
            token: "INT-2026-005",
            title: "Phishing Website Campaign Targeting Seniors",
            description: "Received a link (delhi-pension-verify.com) that asks for bank details. Appears to be a scam.",
            status: "SUBMITTED",
            priority: "MEDIUM",
            location_data: JSON.stringify({ lat: 28.6139, lng: 77.2090, address: "Cyber Space" }),
            is_anonymous: true,
            assigned_unit_id: unitId,
            category_id: getCatId("Cyber Crime / Phishing"),
            is_public: true,
            reward_amount: null
        },
        {
            token: "INT-2026-006",
            title: "Illegal Gas Bottling in Residential Area",
            description: "Small shop transferring gas between cylinders dangerously. High risk of explosion.",
            status: "CLOSED",
            priority: "HIGH",
            location_data: JSON.stringify({ lat: 28.6692, lng: 77.2326, address: "Old Delhi, Chandni Chowk" }),
            is_anonymous: true,
            assigned_unit_id: unitId,
            category_id: getCatId("Public Nuisance"),
            is_public: true,
            reward_amount: null
        },
        {
            token: "INT-2026-007",
            title: "Weapon Smuggling Intelligence",
            description: "Attempt to bring country-made pistols into the city inside a fruit truck across the border.",
            status: "SUBMITTED",
            priority: "HIGH",
            location_data: JSON.stringify({ lat: 28.8244, lng: 77.1000, address: "Singhu Border" }),
            is_anonymous: true,
            assigned_unit_id: unitId,
            category_id: getCatId("Illegal Arms / Firework"),
            is_public: false,
            reward_amount: "₹1,00,000"
        },
        {
            token: "INT-2026-008",
            title: "Night-time Eve Teasing at Bus Stop",
            description: "Group of bikers harassing women waiting for the last bus home. Constant issue for the past week.",
            status: "SUBMITTED",
            priority: "HIGH",
            location_data: JSON.stringify({ lat: 28.5672, lng: 77.1908, address: "Safdarjung Enclave Bus Stop" }),
            is_anonymous: true,
            assigned_unit_id: unitId,
            category_id: getCatId("Women Safety / Harassment"),
            is_public: true,
            reward_amount: null
        },
        {
            token: "INT-2026-009",
            title: "Illegal Gambling Den Operation",
            description: "Basement of 'Sunshine Apartments' used for high-stakes betting every Sunday night.",
            status: "REVIEWED",
            priority: "MEDIUM",
            location_data: JSON.stringify({ lat: 28.6304, lng: 77.0819, address: "Janakpuri" }),
            is_anonymous: true,
            assigned_unit_id: unitId,
            category_id: getCatId("Gambling / Illegal Betting"),
            is_public: true,
            reward_amount: "₹10,000"
        },
        {
            token: "INT-2026-010",
            title: "Cattle Smuggling Truck Movement",
            description: "Truck spotted frequently transporting cows illegally towards the state border in the dead of night.",
            status: "SUBMITTED",
            priority: "MEDIUM",
            location_data: JSON.stringify({ lat: 28.4595, lng: 77.0266, address: "Gurgaon-Delhi Border" }),
            is_anonymous: true,
            assigned_unit_id: unitId,
            category_id: getCatId("Cattle Smuggling"),
            is_public: true,
            reward_amount: "₹20,000"
        },
        {
            token: "INT-2026-011",
            title: "Human Trafficking Racket Identified",
            description: "Broker seen bringing several young girls into an unregistered guest house under false pretenses.",
            status: "SUBMITTED",
            priority: "CRITICAL",
            location_data: JSON.stringify({ lat: 28.6448, lng: 77.2167, address: "Paharganj Guest House Area" }),
            is_anonymous: true,
            assigned_unit_id: unitId,
            category_id: getCatId("Human Trafficking"),
            is_public: false,
            reward_amount: "₹1,50,000"
        },
        {
            token: "INT-2026-012",
            title: "Gang Recruitment in Local School",
            description: "External members seen trying to influence school teenagers to join their criminal gang activities.",
            status: "REVIEWED",
            priority: "HIGH",
            location_data: JSON.stringify({ lat: 28.6139, lng: 77.2090, address: "Civil Lines School District" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: getCatId("Organized Crime / Gangs"),
            is_public: true,
            reward_amount: "₹30,000"
        },
        {
            token: "INT-2026-013",
            title: "Land Grabbing Attempt by Local Land Mafia",
            description: "Public park area being fenced by goons claiming it to be private property with forged documents.",
            status: "SUBMITTED",
            priority: "MEDIUM",
            location_data: JSON.stringify({ lat: 28.7041, lng: 77.1025, address: "Vasant Kunj" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: getCatId("Land Grabbing"),
            is_public: true,
            reward_amount: null
        },
        {
            token: "INT-2026-014",
            title: "Industrial Waste Dump in Yamuna River",
            description: "Chemical units releasing untreated toxic waste directly into the river at 2 AM daily.",
            status: "SUBMITTED",
            priority: "MEDIUM",
            location_data: JSON.stringify({ lat: 28.6139, lng: 77.2090, address: "Yamuna Bank near Wazirabad" }),
            is_anonymous: true,
            assigned_unit_id: unitId,
            category_id: getCatId("Environmental / Pollution"),
            is_public: true,
            reward_amount: null
        },
        {
            token: "INT-2026-015",
            title: "Child Labor in Glass Factory",
            description: "Children under 14 seen working in extreme heat at a small-scale glass-cutting unit.",
            status: "ACTIONED",
            priority: "HIGH",
            location_data: JSON.stringify({ lat: 28.6508, lng: 77.3000, address: "Seelampur Industrial Hub" }),
            is_anonymous: true,
            assigned_unit_id: unitId,
            category_id: getCatId("Child Safety / Labor"),
            is_public: true,
            reward_amount: "₹15,000"
        },
        {
            token: "INT-2026-016",
            title: "Massive Liquor Haul Information",
            description: "Illegal liquor stored in the basement of a grocery store for distribution during local elections.",
            status: "SUBMITTED",
            priority: "HIGH",
            location_data: JSON.stringify({ lat: 28.5355, lng: 77.3910, address: "Badarpur Border" }),
            is_anonymous: true,
            assigned_unit_id: unitId,
            category_id: getCatId("Liquor Smuggling"),
            is_public: false,
            reward_amount: "₹40,000"
        },
        {
            token: "INT-2026-017",
            title: "Threat Call Recording - Suspicious",
            description: "Anonymous call received with vague threats of a bomb in a shopping mall. Recording available.",
            status: "SUBMITTED",
            priority: "CRITICAL",
            location_data: JSON.stringify({ lat: 28.4595, lng: 77.0266, address: "Select Citywalk, Saket" }),
            is_anonymous: true,
            assigned_unit_id: unitId,
            category_id: getCatId("Terrorism / Security Threat"),
            is_public: false,
            reward_amount: "₹5,00,000"
        },
        {
            token: "INT-2026-018",
            title: "Financial Scam: 'Double Your Money' 24-hour Scheme",
            description: "Group of people persuading vendors to invest their daily earnings with a 100% return guarantee in 24h.",
            status: "REVIEWED",
            priority: "MEDIUM",
            location_data: JSON.stringify({ lat: 28.6139, lng: 77.2090, address: "Karol Bagh Market Area" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: getCatId("Financial Fraud / Ponzi"),
            is_public: true,
            reward_amount: "₹5,000"
        },
        {
            token: "INT-2026-019",
            title: "Extortion Call Information",
            description: "Local shopkeeper being threatened for 5 Lakhs 'protection money'. Caller claimed to be part of the 'XYZ gang'.",
            status: "SUBMITTED",
            priority: "HIGH",
            location_data: JSON.stringify({ lat: 28.6304, lng: 77.0819, address: "Tilak Nagar" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: getCatId("Extortion / Protection Money"),
            is_public: false,
            reward_amount: "₹50,000"
        },
        {
            token: "INT-2026-020",
            title: "Violent Brawl in Public Park",
            description: "Group of young men shouting and using weapons during a violent fight in a public area just now.",
            status: "ACTIONED",
            priority: "HIGH",
            location_data: JSON.stringify({ lat: 28.7041, lng: 77.1025, address: "Lodhi Garden" }),
            is_anonymous: false,
            assigned_unit_id: unitId,
            category_id: getCatId("Assault / Violence"),
            is_public: true,
            reward_amount: null
        }
    ];

    for (const lead of leadsData) {
        await knex("leads").insert({
            ...lead,
            location_data: lead.location_data ? JSON.parse(lead.location_data) : null,
            created_at: knex.fn.now(),
            updated_at: knex.fn.now()
        }).onConflict("token").merge();
    }
}
