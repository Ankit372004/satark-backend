import type { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
    // 1. Ensure Categories exist
    const categories = [
        { name: "Traffic Advisory", priority_weight: 1 },
        { name: "SOS / Emergency", priority_weight: 5 },
        { name: "Terrorism / Threats", priority_weight: 5 },
        { name: "Drug Rackets", priority_weight: 4 },
        { name: "Money Laundering", priority_weight: 3 },
        { name: "Corruption", priority_weight: 4 },
        { name: "Human Trafficking", priority_weight: 5 },
        { name: "Cyber Crime", priority_weight: 2 },
        { name: "Organized Crime", priority_weight: 4 },
        { name: "Missing Persons", priority_weight: 4 },
        { name: "Reward Eligible", priority_weight: 3 },
        { name: "Hotspots", priority_weight: 2 },
        { name: "Terrorism / Security Threat", priority_weight: 5 },
        { name: "Narcotics / Drug Peddling", priority_weight: 4 },
        { name: "Cyber Crime / Phishing", priority_weight: 2 },
        { name: "Theft / Burglary", priority_weight: 1 },
        { name: "Assault / Violence", priority_weight: 3 },
        { name: "Missing Person", priority_weight: 4 },
        { name: "Illegal Arms / Firework", priority_weight: 4 },
        { name: "Organized Crime / Gangs", priority_weight: 4 },
        { name: "Public Nuisance", priority_weight: 1 },
        { name: "Land Grabbing", priority_weight: 3 },
        { name: "Financial Fraud / Ponzi", priority_weight: 2 },
        { name: "Gambling / Illegal Betting", priority_weight: 2 },
        { name: "Women Safety / Harassment", priority_weight: 4 },
        { name: "Child Safety / Labor", priority_weight: 4 },
        { name: "Environmental / Pollution", priority_weight: 1 },
        { name: "Liquor Smuggling", priority_weight: 2 },
        { name: "Cattle Smuggling", priority_weight: 2 },
        { name: "Extortion / Protection Money", priority_weight: 4 },
        { name: "Wanted Criminal Spotted", priority_weight: 5 }
    ];

    for (const cat of categories) {
        await knex("lead_categories").insert(cat).onConflict("name").merge();
    }

    const categoryRows = await knex("lead_categories").select("id", "name");
    const getCatId = (name: string) => categoryRows.find(c => c.name === name)?.id;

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
            reward_amount: "₹2,00,000"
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
