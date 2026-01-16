import { type Request, type Response, type NextFunction } from 'express';
import db from '../db/knex.js';
import { type AuthRequest } from './authMiddleware.js';

export const checkJurisdiction = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const user = (req as AuthRequest).user;
        const leadId = req.params.id || req.params.leadId;

        if (!user) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }

        const lead = await db('leads').where({ id: leadId }).first();
        if (!lead) {
            res.status(404).json({ error: "Lead not found" });
            return;
        }

        if (user.role === 'Spl. CP' || user.role === 'Jt. CP') { // Adding Jt. CP for filtering
            return next();
        }

        // Rule 1.5: Universal Access for Public/Safe Leads
        // All officers can see WANTED, MISSING, ALERTS regardless of jurisdiction
        const SHARED_STATUSES = ['WANTED', 'MISSING', 'ALERT', 'INFO_SEEKING'];
        if (lead.is_public || SHARED_STATUSES.includes(lead.status)) {
            return next();
        }

        // Rule 2: Specialized Units only see their own leads
        // Assuming UNIT_HEAD role logic
        if (user.role === 'UNIT_HEAD') {
            if (lead.assigned_unit_id === user.unit_id) return next();
        }

        // Rule 3: Hierarchical Access (DCP/ACP/SHO)
        // Check if the lead's unit is the user's unit OR a descendant of the user's unit
        const result = await db.raw(`
            WITH RECURSIVE unit_tree AS (
                SELECT id, parent_unit_id FROM units WHERE id = ? -- User's Unit
                UNION ALL
                SELECT u.id, u.parent_unit_id FROM units u
                INNER JOIN unit_tree ut ON u.parent_unit_id = ut.id
            )
            SELECT EXISTS (SELECT 1 FROM unit_tree WHERE id = ?) as is_authorized
        `, [user.unit_id, lead.assigned_unit_id]);

        const isAuthorized = result.rows[0].is_authorized;

        if (isAuthorized) {
            // Audit the read access
            await db('audit_logs').insert({
                user_id: user.id,
                action: 'READ_LEAD',
                target_lead_id: lead.id,
                metadata: { access_type: 'JURISDICTION_CHECK_PASS' }
            });
            return next();
        }

        res.status(403).json({ error: "Access Denied: Out of Jurisdiction" });

    } catch (error) {
        console.error("Jurisdiction Check Error:", error);
        res.status(500).json({ error: "Internal Server Error during Jurisdiction Check" });
    }
};
