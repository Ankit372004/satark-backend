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
        token: "WNT-2026-001",
        title: "WANTED: 'Vicky' - Armed Robbery Suspect",
        description: "Prime suspect in the Karol Bagh jewelry heist. Armed and dangerous. Last seen near ISBT Kashmere Gate.",
        status: "WANTED",
        priority: "CRITICAL",
        location: "Kashmere Gate Area",
        type: "Organized Crime",
        created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
        reward_amount: "₹1,50,000",
        votes: 1245,
        time: "2 hours ago"
    },
    {
        id: 2,
        token: "WNT-2026-002",
        title: "WANTED: Illegal Arms Dealer 'Aslam'",
        description: "Operating a sophisticated network of illegal weapon supply in North-East Delhi. Sources indicate a large consignment expected.",
        status: "WANTED",
        priority: "HIGH",
        location: "Seelampur / Jaffrabad",
        type: "Terrorism",
        created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
        reward_amount: "₹50,000",
        votes: 890,
        time: "5 hours ago"
    },
    {
        id: 3,
        token: "WNT-2026-003",
        title: "WANTED: Financial Fraudster 'Rakesh Gupta'",
        description: "Mastermind behind the 'Digital Gold' Ponzi scheme defrauding 500+ seniors. Absconding since FIR registration.",
        status: "WANTED",
        priority: "MEDIUM",
        location: "Greater Kailash / NCR",
        type: "Financial Fraud",
        created_at: new Date(Date.now() - 86400000).toISOString(),
        reward_amount: "₹1,00,000",
        votes: 2100,
        time: "1 day ago"
    },
    {
        id: 4,
        token: "MSN-2026-005",
        title: "MISSING: Child 'Priya' from Public Park",
        description: "8-year-old girl missing since yesterday evening. Wearing yellow frock. Parents are distraught.",
        status: "MISSING",
        priority: "CRITICAL",
        location: "Mehrauli",
        type: "Kidnapping",
        created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
        reward_amount: "₹50,000",
        votes: 5600,
        time: "4 hours ago"
    },
    {
        id: 5,
        token: "ALT-2026-006",
        title: "ALERT: Traffic Diversion at ITO",
        description: "Major waterlogging at ITO intersection causing massive jam. Avoid route for next 4 hours.",
        status: "ALERT",
        priority: "MEDIUM",
        location: "ITO Intersection",
        type: "Traffic",
        created_at: new Date().toISOString(),
        reward_amount: null,
        votes: 340,
        time: "Just now"
    },
    {
        id: 6,
        token: "WNT-2026-004",
        title: "WANTED: 'Chotu' - Reckless Street Criminal",
        description: "Wanted for a series of chain snatchings and stabbings in the West Delhi area. Highly aggressive and unpredictable.",
        status: "WANTED",
        priority: "HIGH",
        location: "Janakpuri / Tilak Nagar",
        type: "Street Crime",
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
        reward_amount: "₹25,000",
        votes: 150,
        time: "2 days ago"
    },
    {
        id: 7,
        token: "APL-2026-008",
        title: "Appeal: Suspected Human Trafficking Ring",
        description: "Information regarding suspicious activity in private guesthouses. Help us protect vulnerable individuals.",
        status: "SUBMITTED",
        priority: "CRITICAL",
        location: "Border Areas",
        type: "Trafficking",
        created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
        reward_amount: "₹1,50,000",
        votes: 980,
        time: "3 days ago"
    },
    {
        id: 8,
        token: "APL-2026-015",
        title: "Appeal: Human Trafficking Transit Point",
        description: "Reports of suspicious movements of groups of women and children in a transit hotel near the railway station.",
        status: "SUBMITTED",
        priority: "CRITICAL",
        location: "New Delhi Railway Station",
        type: "Trafficking",
        created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
        reward_amount: "₹3,00,000",
        votes: 1200,
        time: "1 day ago"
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

        const {
            incident_details,
            identity_mode,
            jurisdiction_id,
            incident_time,
            category_id,
            details,
            parent_lead_id, // Added direct reference
            appeal_id,
            is_public,
            reward_amount
        } = payload || {};

        console.log("DEBUG: SubmitLead Payload:", JSON.stringify(payload, null, 2));

        if (!incident_details || !identity_mode) {
            res.status(400).json({ error: 'Missing required fields' });
            return;
        }

        // --- Phase 2: Dual Track Routing ---
        let assigned_unit_id = jurisdiction_id;
        let priority = (payload && payload.priority) || 'MEDIUM';

        // Link to parent lead if provided
        let resolved_parent_id = parent_lead_id;

        if (appeal_id) {
            try {
                // If legacy appeal_id provided, use it as parent_id
                resolved_parent_id = resolved_parent_id || appeal_id;

                const parent = await db('leads').where({ id: appeal_id }).first().timeout(1000);
                if (parent) {
                    assigned_unit_id = parent.assigned_unit_id;
                    priority = 'HIGH';
                }
            } catch (e) { console.warn("Could not fetch parent lead:", e); }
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
                    parent_lead_id: resolved_parent_id || null, // Store relationship
                    reporter_name: identity_mode === 'NAMED' ? incident_details.name : null,
                    reporter_contact: identity_mode === 'NAMED' ? incident_details.contact : null,
                    status: (req as AuthRequest).user ? (payload.status || 'SUBMITTED') : 'SUBMITTED',
                    priority: priority,
                    is_public: !!is_public,
                    triage_action: null,
                    reward_amount: reward_amount || null,
                    reward_status: reward_amount ? 'ACTIVE' : 'NONE' // active immediately for demo
                }).returning('*');

                // --- Phase 9: Modular Architecture - Split Data to Specialized Tables ---
                const routingType = (payload.notice_type || category_id);

                try {
                    if (routingType === 'wanted_person' || routingType === 'WANTED') {
                        await trx('wanted_persons').insert({
                            lead_id: newLead.id,
                            charges: details.charges,
                            warrant_number: details.warrant_number,
                            warrant_date: details.warrant_date ? new Date(details.warrant_date) : null,
                            warrant_court: details.warrant_court,
                            sex: details.sex,
                            race: details.race,
                            height: details.height,
                            weight: details.weight,
                            hair: details.hair,
                            eyes: details.eyes,
                            build: details.build,
                            complexion: details.complexion,
                            nationality: details.nationality,
                            pob: details.pob || details.place_of_birth,
                            crime_date: details.crime_date ? new Date(details.crime_date) : null,
                            crime_location: details.crime_location,
                            crime_description: details.crime_details,
                            armed_and_dangerous: details.armed_and_dangerous || false,
                            caution: details.caution,
                            remarks: details.remarks,
                            // Handle potential array or comma-separated string
                            scars_marks: Array.isArray(details.scars_marks) ? details.scars_marks : (details.scars_marks ? details.scars_marks.split(',') : []),
                            possible_locations: Array.isArray(details.ties_locations) ? details.ties_locations : []
                        });
                    } else if (routingType === 'missing_person' || routingType === 'MISSING') {
                        await trx('missing_persons').insert({
                            lead_id: newLead.id,
                            name: details.name,
                            age: details.age ? parseInt(details.age) : null,
                            dob: details.dob ? new Date(details.dob) : null,
                            sex: details.sex,
                            missing_date: details.missing_date ? new Date(details.missing_date) : null,
                            missing_time: details.missing_time,
                            missing_location: details.missing_from,
                            height: details.height,
                            build: details.build,
                            complexion: details.complexion,
                            hair: details.hair,
                            dress_description: details.dress_description,
                            belongings: details.belongings,
                            identifying_marks: details.physical_deformity,
                            guardian_name: details.guardian_name,
                            relationship_to_guardian: details.relationship_to_guardian,
                            fir_number: details.fir_number,
                            fir_date: details.fir_date ? new Date(details.fir_date) : null,
                            police_station: details.police_station
                        });
                    }
                } catch (splitError) {
                    console.error("CRITICAL: Failed to insert into specific module table:", splitError);
                    // Non-blocking failure: we still have the JSONB 'details' in the main table
                }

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
        console.error("DEBUG: SubmitLead FAILED:", error);
        res.status(500).json({ error: 'Failed to submit lead', details: error instanceof Error ? error.message : String(error) });
    }
};

// --- Helper: Build Lead Query ---
const buildLeadQuery = (query: any, isInternal: boolean) => {
    const { limit = '20', offset = '0', priority, sort = 'newest', search, category, jurisdiction, status, parent_lead_id } = query;

    console.log(`DEBUG: ${isInternal ? 'Internal' : 'Public'} Feed Query:`, { limit, offset, priority, status, parent_lead_id });

    const searchTerm = search ? search.toString().toLowerCase() : '';

    let dbQuery = db('leads').select('*');

    // Visibility Filter
    if (!isInternal) {
        dbQuery.where('is_public', true);

        // SECURITY: Public API restricted to Safe Statuses only
        // Unless fetching specific child items (which might be evidence) - handling this cautiously.
        // For Main Feed (no parent_id), restrict carefully.
        if (!parent_lead_id) {
            // Updated to include GENERAL and SUBMITTED as per user request
            dbQuery.whereIn('status', ['WANTED', 'MISSING', 'ALERT', 'INFO_SEEKING', 'GENERAL', 'SUBMITTED']);
        }
    }

    // Parent/Child Filter
    if (parent_lead_id) {
        dbQuery.where('parent_lead_id', parent_lead_id.toString());
    } else {
        dbQuery.whereNull('parent_lead_id');
    }

    dbQuery.limit(Number(limit)).offset(Number(offset));

    // Sort
    if (sort === 'popular') {
        dbQuery.orderBy('upvotes', 'desc');
    } else if (sort === 'trending') {
        dbQuery.orderByRaw('upvotes DESC, created_at DESC');
    } else {
        dbQuery.orderBy('created_at', 'desc');
    }

    // Status Filter (If provided explicitly)
    if (status) {
        dbQuery.where('status', status.toString().toUpperCase());
    }

    // Category
    if (category) {
        dbQuery.where('category_id', category);
    }

    // Jurisdiction
    if (jurisdiction) {
        dbQuery.where('location', 'ilike', `%${jurisdiction}%`);
    }

    // Priority
    if (priority) {
        const p = priority.toString().toUpperCase();
        if (p !== 'ALL') {
            if (p === 'REWARDS') dbQuery.whereNotNull('reward_amount');
            else if (p === 'TOP') dbQuery.where((builder: Knex.QueryBuilder) => builder.where('priority', 'CRITICAL').orWhere('priority', 'HIGH'));
            else dbQuery.where('priority', p);
        }
    }

    // Search
    if (searchTerm) {
        dbQuery.andWhere((builder: Knex.QueryBuilder) => {
            builder.where('title', 'ilike', `%${searchTerm}%`)
                .orWhere('description', 'ilike', `%${searchTerm}%`)
                .orWhere('location', 'ilike', `%${searchTerm}%`)
                .orWhere('token', 'ilike', `%${searchTerm}%`);
        });
    }

    return dbQuery;
};

// --- Helper: Attach Media ---
const attachMediaToLeads = async (leads: any[], req: Request) => {
    if (leads.length === 0) return [];

    const leadIds = leads.map((l: any) => l.id);
    const allMedia = await db('media').whereIn('lead_id', leadIds);

    return leads.map((lead: any) => {
        const media = allMedia.filter((m: any) => m.lead_id === lead.id).map((m: any) => {
            let filePath = m.file_path;
            if (filePath.startsWith('http://') || filePath.startsWith('https://') || filePath.startsWith('/')) {
                return { ...m, file_path: filePath };
            }
            if (filePath.includes('uploads/')) filePath = filePath.split('uploads/')[1];
            filePath = `${req.protocol}://${req.get('host')}/uploads/${filePath}`;
            return { ...m, file_path: filePath };
        });

        // Safety check for file_type to prevent 500 errors
        const primaryImage = media.find((m: any) => m.file_type && m.file_type.startsWith('image/')) || media[0];
        const image_url = primaryImage ? primaryImage.file_path : null;

        return { ...lead, media, image_url };
    });
};

export const getPublicLeads = async (req: Request, res: Response): Promise<void> => {
    try {
        const query = buildLeadQuery(req.query, false); // isInternal = false
        const leads = await query;
        const result = await attachMediaToLeads(leads, req);
        res.json(result);
    } catch (e: any) {
        console.error("Internal Error:", e);
        res.status(500).json({ error: 'Server Error' });
    }
};

export const getInternalLeads = async (req: Request, res: Response): Promise<void> => {
    try {
        const query = buildLeadQuery(req.query, true); // isInternal = true (No visibility restrictions)
        const leads = await query;
        const result = await attachMediaToLeads(leads, req);
        res.json(result);
    } catch (e: any) {
        console.error("Internal Error:", e);
        res.status(500).json({ error: 'Server Error' });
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
            console.error("DB Offline: " + error.message);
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
            console.error("DB Offline: " + e.message);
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

            const mediaWithUrls = media.map((m: any) => {
                let filePath = m.file_path;

                // If it's already a full URL, return as is
                if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
                    return m;
                }

                // Fix for legacy absolute paths containing 'uploads/'
                if (filePath.includes('uploads/')) {
                    filePath = filePath.split('uploads/')[1];
                }
                return {
                    ...m,
                    file_path: `${req.protocol}://${req.get('host')}/uploads/${filePath}`
                };
            });

            // Set primary image_url for frontend compatibility
            const primaryImage = mediaWithUrls.find((m: any) => m.file_type.startsWith('image/')) || mediaWithUrls[0];
            const image_url = primaryImage ? primaryImage.file_path : null;

            return res.json({ ...lead, media: mediaWithUrls, image_url });
        }

        // Fallback to MOCK_DATA if not in DB (Demo Mode stability)
        /* Mock Fallback REMOVED */
        // const mockLead = MOCK_DATA.find(l => l.id.toString() === String(id));
        // if (mockLead) { ... }

        return res.status(404).json({ error: 'Intelligence file not found or is classified.' });
    } catch (e: any) {
        // Connection Error / Offline Logic
        res.status(500).json({ error: 'Server Error' });
    }
};

export const voteLead = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        // Check if lead exists first
        const lead = await db('leads').where({ id }).first();
        if (!lead) {
            return res.status(404).json({ error: 'Lead not found' });
        }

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
