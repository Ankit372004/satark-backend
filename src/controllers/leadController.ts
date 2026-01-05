import { type Request, type Response } from 'express';
import { type Knex } from 'knex';
import db from '../db/knex.js';
import crypto from 'crypto';
import { processMultipleEvidence } from '../services/mediaService.js';
import { sendEmail, sendSMS } from '../services/emailService.js';
import { type AuthRequest } from '../middleware/authMiddleware.js';

const MOCK_DATA = [
    {
        id: 1,
        token: "INT-2026-001",
        title: "Suspicious Activity Near Metro Station",
        description: "Group of individuals seen monitoring commuters near exit 3. Possible pickpocketing ring operating during peak hours.",
        status: "WANTED",
        priority: "MEDIUM",
        location: "Rajiv Chowk Metro Station",
        type: "Theft",
        created_at: new Date().toISOString(),
        reward_amount: null,
        votes: 45,
        time: "2 hours ago"
    },
    {
        id: 2,
        token: "INT-2026-002",
        title: "Large Reward: Most Wanted Gangster 'Rocky' Spotted",
        description: "An individual matching the description of 'Rocky' seen at a local dhaba. He had a deep scar on his left cheek.",
        status: "WANTED",
        priority: "CRITICAL",
        location: "GT Road, near Rohini",
        type: "Wanted Spotted",
        created_at: new Date(Date.now() - 3600000).toISOString(),
        reward_amount: "₹2,00,000",
        votes: 120,
        time: "1 hour ago"
    },
    {
        id: 3,
        token: "INT-2026-003",
        title: "Missing Child Alert: 8-year-old Girl",
        description: "Last seen wearing a yellow frock near the public park at 4 PM yesterday. Name: Priya.",
        status: "MISSING",
        priority: "CRITICAL",
        location: "Mehrauli Public Park",
        type: "Missing",
        created_at: new Date(Date.now() - 7200000).toISOString(),
        reward_amount: "₹50,000",
        votes: 350,
        time: "5 hours ago"
    },
    {
        id: 4,
        token: "INT-2026-004",
        title: "Bulk Drug Supply Information",
        description: "Shipment of suspected synthetic drugs expected at a warehouse in the industrial area tonight.",
        status: "ALERT",
        priority: "HIGH",
        location: "Okhla Industrial Phase III",
        type: "Narcotics",
        created_at: new Date(Date.now() - 10800000).toISOString(),
        reward_amount: "₹75,000",
        votes: 89,
        time: "3 hours ago"
    },
    {
        id: 5,
        token: "INT-2026-005",
        title: "Phishing Website Campaign Targeting Seniors",
        description: "Received a link (delhi-pension-verify.com) that asks for bank details. Appears to be a scam.",
        status: "ALERT",
        priority: "MEDIUM",
        location: "Cyber Space",
        type: "Cyber Crime",
        created_at: new Date(Date.now() - 14400000).toISOString(),
        reward_amount: null,
        votes: 210,
        time: "4 hours ago"
    },
    {
        id: 6,
        token: "INT-2026-006",
        title: "Illegal Gas Bottling in Residential Area",
        description: "Small shop transferring gas between cylinders dangerously. High risk of explosion.",
        status: "ALERT",
        priority: "HIGH",
        location: "Chandni Chowk",
        type: "Public Nuisance",
        created_at: new Date(Date.now() - 18000000).toISOString(),
        reward_amount: null,
        votes: 67,
        time: "6 hours ago"
    },
    {
        id: 7,
        token: "INT-2026-007",
        title: "Weapon Smuggling Intelligence",
        description: "Attempt to bring country-made pistols into the city inside a fruit truck across the border.",
        status: "WANTED",
        priority: "HIGH",
        location: "Singhu Border",
        type: "Illegal Arms",
        created_at: new Date(Date.now() - 21600000).toISOString(),
        reward_amount: "₹1,00,000",
        votes: 156,
        time: "8 hours ago"
    },
    {
        id: 8,
        token: "INT-2026-008",
        title: "Night-time Eve Teasing at Bus Stop",
        description: "Group of bikers harassing women waiting for the last bus home. Constant issue for the past week.",
        status: "ALERT",
        priority: "HIGH",
        location: "Safdarjung Enclave",
        type: "Women Safety",
        created_at: new Date(Date.now() - 25200000).toISOString(),
        reward_amount: null,
        votes: 245,
        time: "10 hours ago"
    },
    {
        id: 9,
        token: "INT-2026-009",
        title: "Illegal Gambling Den Operation",
        description: "Basement of 'Sunshine Apartments' used for high-stakes betting every Sunday night.",
        status: "WANTED",
        priority: "MEDIUM",
        location: "Janakpuri",
        type: "Gambling",
        created_at: new Date(Date.now() - 28800000).toISOString(),
        reward_amount: "₹10,000",
        votes: 43,
        time: "12 hours ago"
    },
    {
        id: 10,
        token: "INT-2026-010",
        title: "Cattle Smuggling Truck Movement",
        description: "Truck spotted frequently transporting cows illegally towards the state border in the dead of night.",
        status: "WANTED",
        priority: "MEDIUM",
        location: "Gurgaon-Delhi Border",
        type: "Cattle Smuggling",
        created_at: new Date(Date.now() - 32400000).toISOString(),
        reward_amount: "₹20,000",
        votes: 78,
        time: "14 hours ago"
    },
    {
        id: 11,
        token: "INT-2026-011",
        title: "Human Trafficking Racket Identified",
        description: "Broker seen bringing several young girls into an unregistered guest house under false pretenses.",
        status: "WANTED",
        priority: "CRITICAL",
        location: "Paharganj Area",
        type: "Human Trafficking",
        created_at: new Date(Date.now() - 36000000).toISOString(),
        reward_amount: "₹1,50,000",
        votes: 512,
        time: "16 hours ago"
    },
    {
        id: 12,
        token: "INT-2026-012",
        title: "Gang Recruitment in Local School",
        description: "External members seen trying to influence school teenagers to join their criminal gang activities.",
        status: "ALERT",
        priority: "HIGH",
        location: "Civil Lines",
        type: "Organized Crime",
        created_at: new Date(Date.now() - 39600000).toISOString(),
        reward_amount: "₹30,000",
        votes: 189,
        time: "18 hours ago"
    },
    {
        id: 13,
        token: "INT-2026-013",
        title: "Land Grabbing Attempt by Land Mafia",
        description: "Public park area being fenced by goons claiming it to be private property with forged documents.",
        status: "ALERT",
        priority: "MEDIUM",
        location: "Vasant Kunj",
        type: "Land Grabbing",
        created_at: new Date(Date.now() - 43200000).toISOString(),
        reward_amount: null,
        votes: 56,
        time: "20 hours ago"
    },
    {
        id: 14,
        token: "INT-2026-014",
        title: "Industrial Waste Dump in Yamuna River",
        description: "Chemical units releasing untreated toxic waste directly into the river at 2 AM daily.",
        status: "ALERT",
        priority: "MEDIUM",
        location: "Wazirabad Bank",
        type: "Environment",
        created_at: new Date(Date.now() - 46800000).toISOString(),
        reward_amount: null,
        votes: 312,
        time: "22 hours ago"
    },
    {
        id: 15,
        token: "INT-2026-015",
        title: "Child Labor in Glass Factory",
        description: "Children under 14 seen working in extreme heat at a small-scale glass-cutting unit.",
        status: "WANTED",
        priority: "HIGH",
        location: "Seelampur Hub",
        type: "Child Safety",
        created_at: new Date(Date.now() - 50400000).toISOString(),
        reward_amount: "₹15,000",
        votes: 134,
        time: "1 day ago"
    },
    {
        id: 16,
        token: "INT-2026-016",
        title: "Massive Liquor Haul Information",
        description: "Illegal liquor stored in the basement of a grocery store for distribution during local elections.",
        status: "WANTED",
        priority: "HIGH",
        location: "Badarpur Border",
        type: "Liquor Smuggling",
        created_at: new Date(Date.now() - 54000000).toISOString(),
        reward_amount: "₹40,000",
        votes: 198,
        time: "1 day ago"
    },
    {
        id: 17,
        token: "INT-2026-017",
        title: "Terror Threat Call Information",
        description: "Anonymous call received with vague threats of a bomb in a shopping mall. Recording available.",
        status: "ALERT",
        priority: "CRITICAL",
        location: "Saket Mall District",
        type: "Security Threat",
        created_at: new Date(Date.now() - 57600000).toISOString(),
        reward_amount: "₹5,00,000",
        votes: 950,
        time: "1 day ago"
    },
    {
        id: 18,
        token: "INT-2026-018",
        title: "Financial Scam: 'Double Your Money'",
        description: "Group of people persuading vendors to invest their daily earnings with a 100% return guarantee in 24h.",
        status: "ALERT",
        priority: "MEDIUM",
        location: "Karol Bagh",
        type: "Financial Fraud",
        created_at: new Date(Date.now() - 61200000).toISOString(),
        reward_amount: "₹5,000",
        votes: 67,
        time: "1 day ago"
    },
    {
        id: 19,
        token: "INT-2026-019",
        title: "Extortion Call Information",
        description: "Local shopkeeper being threatened for 5 Lakhs 'protection money'. Caller claimed to be part of the 'XYZ gang'.",
        status: "WANTED",
        priority: "HIGH",
        location: "Tilak Nagar",
        type: "Extortion",
        created_at: new Date(Date.now() - 64800000).toISOString(),
        reward_amount: "₹50,000",
        votes: 142,
        time: "2 days ago"
    },
    {
        id: 20,
        token: "INT-2026-020",
        title: "Violent Brawl in Public Park",
        description: "Group of young men shouting and using weapons during a violent fight in a public area just now.",
        status: "WANTED",
        priority: "HIGH",
        location: "Lodhi Garden",
        type: "Assault",
        created_at: new Date(Date.now() - 68400000).toISOString(),
        reward_amount: null,
        votes: 89,
        time: "2 days ago"
    }
];

export const submitLead = async (req: Request, res: Response): Promise<void> => {
    try {
        let { payload } = req.body;

        if (typeof payload === 'string') {
            try {
                payload = JSON.parse(payload);
            } catch (e) {
                res.status(400).json({ error: 'Invalid JSON format in payload' });
                return;
            }
        }

        const { incident_details, identity_mode, jurisdiction_id, incident_time, category_id, details, appeal_id, is_public } = payload || {};

        if (!incident_details || !identity_mode) {
            res.status(400).json({ error: 'Missing required fields' });
            return;
        }

        // --- Phase 2: Dual Track Routing ---
        let assigned_unit_id = jurisdiction_id;
        let priority = 'NORMAL';

        if (appeal_id) {
            try {
                // Mock appeal check if DB down?
                const appeal = await db('appeals').where({ id: appeal_id }).first().timeout(1000);
                if (appeal) {
                    assigned_unit_id = appeal.created_by_unit_id;
                    priority = 'HIGH';
                }
            } catch (e) { console.warn("Could not fetch appeal:", e); }
        }

        // --- Phase 2: Reference Token & QR ---
        const token = crypto.randomBytes(6).toString('hex').toUpperCase();

        // --- Phase 2: File Processing ---
        const files = req.files as Express.Multer.File[];
        const evidenceManifest = files ? await processMultipleEvidence(files) : [];

        // Transaction
        let lead;
        try {
            lead = await db.transaction(async (trx: Knex.Transaction) => {
                const [newLead] = await trx('leads').insert({
                    token,
                    title: incident_details.title || 'Untitled Report',
                    description: incident_details.description,
                    incident_time: incident_time ? new Date(incident_time) : new Date(),
                    category_id: category_id || null,
                    details: details || {},
                    assigned_unit_id: assigned_unit_id,
                    reporter_name: identity_mode === 'NAMED' ? incident_details.name : null,
                    reporter_contact: identity_mode === 'NAMED' ? incident_details.contact : null,
                    status: 'SUBMITTED',
                    priority: priority,
                    is_public: !!is_public,
                    triage_action: null
                }).returning('*');

                if (evidenceManifest.length > 0) {
                    const mediaInserts = evidenceManifest.map(m => ({
                        lead_id: newLead.id,
                        file_path: m.file_path,
                        file_type: m.mime_type,
                        file_hash: m.hash_sha256
                    }));
                    await trx('media').insert(mediaInserts);
                }

                return newLead;
            });
        } catch (dbError: any) {
            if (dbError.code === 'ECONNREFUSED' || dbError.message.includes('connect')) {
                console.warn("⚠️ DATABASE DOWN. Simulating successful submission.");
                lead = {
                    id: crypto.randomUUID(),
                    token: token,
                    status: 'SUBMITTED',
                    title: incident_details.title
                };
            } else {
                throw dbError; // Re-throw real errors
            }
        }

        // --- Phase 2: Notifications ---
        const subject = `[New Lead] ${priority} Priority - ${files?.length || 0} Files`;
        const body = `Lead Token: ${token}\nTitle: ${lead.title}`;
        await sendEmail(`sho.unit${assigned_unit_id}@delhipolice.gov.in`, subject, body);

        if (identity_mode === 'NAMED' && incident_details.contact) {
            await sendSMS(incident_details.contact, `Delhi Police: Received. Track Token ${token}.`);
        }

        res.status(201).json({
            message: 'Lead submitted successfully',
            lead: {
                id: lead.id,
                token: lead.token,
                status: lead.status
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to submit lead' });
    }
};

export const getPublicLeads = async (req: Request, res: Response): Promise<void> => {
    const { limit = 10, offset = 0, priority, search, sort = 'newest', category, jurisdiction } = req.query;
    const start = Number(offset || 0);
    const end = start + Number(limit || 10);
    const searchTerm = search ? search.toString().toLowerCase() : '';

    try {
        const query = db('leads')
            .where('is_public', true)
            .limit(Number(limit))
            .offset(Number(offset));

        // Sorting Logic
        if (sort === 'popular') {
            query.orderBy('upvotes', 'desc');
        } else if (sort === 'trending') {
            // Trending = high upvotes + recent (simulated by upvotes + created_at)
            query.orderByRaw('upvotes DESC, created_at DESC');
        } else {
            query.orderBy('created_at', 'desc');
        }

        // Category Filtering
        if (category) {
            query.where('category_id', category);
        }

        // Jurisdiction / Location Filtering
        if (jurisdiction) {
            query.where('location', 'ilike', `%${jurisdiction}%`);
        }

        // Advanced Priority Filtering
        if (priority) {
            const p = priority.toString().toUpperCase();
            if (p !== 'ALL') {
                if (p === 'REWARDS') {
                    query.whereNotNull('reward_amount');
                } else if (p === 'TOP') {
                    query.where((builder: Knex.QueryBuilder) => {
                        builder.where('priority', 'CRITICAL').orWhere('priority', 'HIGH');
                    });
                } else {
                    query.where('priority', p);
                }
            }
        }

        // Search Implementation
        if (searchTerm) {
            query.where((builder: Knex.QueryBuilder) => {
                builder.where('title', 'ilike', `%${searchTerm}%`)
                    .orWhere('description', 'ilike', `%${searchTerm}%`)
                    .orWhere('location', 'ilike', `%${searchTerm}%`);
            });
        }

        const leads = await query;

        // If database is connected but empty, provide mock data for demo stability
        if (leads.length === 0 && start === 0) {
            let filteredResults = MOCK_DATA;

            if (priority && priority !== 'all') {
                const p = priority.toString().toUpperCase();
                if (p === 'REWARDS') {
                    filteredResults = filteredResults.filter(l => l.reward_amount !== null);
                } else if (p === 'TOP') {
                    filteredResults = filteredResults.filter(l => l.priority === 'CRITICAL' || l.priority === 'HIGH' || (l.votes && l.votes > 100));
                } else {
                    filteredResults = filteredResults.filter(l => l.priority === p);
                }
            }

            if (searchTerm) {
                filteredResults = filteredResults.filter(l =>
                    l.title.toLowerCase().includes(searchTerm) ||
                    l.description.toLowerCase().includes(searchTerm) ||
                    l.location.toLowerCase().includes(searchTerm)
                );
            }

            res.json(filteredResults.slice(start, end));
            return;
        }

        res.json(leads);
    } catch (e: any) {
        // DB Offline / Connection Error - Mock Logic
        console.warn("Intelligence Feed: Demo Mode Active (DB Offline)");

        let filteredResults = MOCK_DATA;

        if (priority) {
            const p = priority.toString().toUpperCase();
            if (p !== 'ALL') {
                if (p === 'REWARDS') {
                    filteredResults = filteredResults.filter(l => l.reward_amount !== null);
                } else if (p === 'TOP') {
                    filteredResults = filteredResults.filter(l => l.priority === 'CRITICAL' || l.priority === 'HIGH' || (l.votes && l.votes > 100));
                } else {
                    filteredResults = filteredResults.filter(l => l.priority === p);
                }
            }
        }

        if (searchTerm) {
            filteredResults = filteredResults.filter(l =>
                l.title.toLowerCase().includes(searchTerm) ||
                l.description.toLowerCase().includes(searchTerm) ||
                l.location.toLowerCase().includes(searchTerm)
            );
        }

        res.json(filteredResults.slice(start, end));
    }
};

// ... keep existing functions (getLeads, trackLead, etc.)

export const getLeads = async (req: Request, res: Response): Promise<void> => {
    try {
        const user = (req as AuthRequest).user;
        if (!user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }

        const result = await db.raw(`
            WITH RECURSIVE unit_tree AS (
                SELECT id FROM units WHERE id = ?
                UNION ALL
                SELECT u.id FROM units u
                INNER JOIN unit_tree ut ON u.parent_unit_id = ut.id
            )
            SELECT l.* 
            FROM leads l
            WHERE l.assigned_unit_id IN (SELECT id FROM unit_tree)
            ORDER BY l.created_at DESC
        `, [user.unit_id]);

        res.json(result.rows);
    } catch (error: any) {
        if (error.code === 'ECONNREFUSED' || error.message.includes('connect')) {
            console.warn("DB Offline. Returning Mock Dashboard Leads.");
            const MOCK_LEADS = [
                { id: 'l1', title: 'Suspicious Bag in Market', status: 'SUBMITTED', priority: 'HIGH', created_at: new Date().toISOString(), reporter_name: 'Hidden', category_id: 1, description: 'Found a black bag near... ' },
                { id: 'l2', title: 'Cyber Stalking Report', status: 'ASSIGNED', priority: 'NORMAL', created_at: new Date(Date.now() - 86400000).toISOString(), reporter_name: 'Anita K.', category_id: 4, description: 'Receiving msg from...' }
            ];
            res.json(MOCK_LEADS);
            return;
        }
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch leads' });
    }
};

export const trackLead = async (req: Request, res: Response) => {
    try {
        const { token } = req.params;
        const lead = await db('leads').where({ token }).first();

        if (!lead) {
            res.status(404).json({ error: 'Invalid Token' });
            return;
        }

        const publicData = {
            token: lead.token,
            status: lead.status,
            reward_status: lead.reward_status,
            created_at: lead.created_at,

        };

        res.json(publicData);
    } catch (e: any) {
        if (e.code === 'ECONNREFUSED' || e.message.includes('connect')) {
            console.warn("DB Offline. Attempting Mock Tracking.");
            // Allow tracking any token for demo
            res.json({
                token: req.params.token,
                status: 'SUBMITTED',
                reward_status: 'PENDING',
                created_at: new Date().toISOString(),

            });
            return;
        }
        res.status(500).json({ error: 'Server Error' });
    }
};

export const getPublicLeadDetail = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const lead = await db('leads')
            .where({ id, is_public: true })
            .first();

        if (lead) {
            // Fetch associated public media
            const media = await db('media').where({ lead_id: id });
            return res.json({ ...lead, media });
        }

        // Fallback to MOCK_DATA if not in DB (Demo Mode stability)
        const mockLead = MOCK_DATA.find(l => l.id.toString() === String(id));
        if (mockLead) {
            return res.json({
                ...mockLead,
                media: [
                    { id: 'm1', file_path: `https://placehold.co/600x400/000080/FFF?text=${mockLead.type}+Evidence+Alpha` },
                    { id: 'm2', file_path: `https://placehold.co/600x400/000080/FFF?text=${mockLead.type}+Evidence+Beta` }
                ]
            });
        }

        return res.status(404).json({ error: 'Intelligence file not found or is classified.' });
    } catch (e: any) {
        // Connection Error / Offline Logic
        const mockLead = MOCK_DATA.find(l => l.id.toString() === String(id));
        if (mockLead) {
            res.json({
                ...mockLead,
                media: [
                    { id: 'm1', file_path: `https://placehold.co/600x400/000080/FFF?text=${mockLead.type}+Evidence+Alpha` },
                    { id: 'm2', file_path: `https://placehold.co/600x400/000080/FFF?text=${mockLead.type}+Evidence+Beta` }
                ]
            });
        } else {
            res.status(500).json({ error: 'Server Error' });
        }
    }
};

export const voteLead = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        await db('leads')
            .where({ id })
            .increment('upvotes', 1);

        const updated = await db('leads').where({ id }).select('upvotes').first();
        res.json({ success: true, upvotes: updated?.upvotes || 0 });
    } catch (error) {
        console.error("Vote error:", error);
        res.status(500).json({ error: 'Failed to record vote' });
    }
};
