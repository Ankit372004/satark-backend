import { type Request, type Response } from 'express';
import { type Knex } from 'knex';
import db from '../db/knex.js';
import { type AuthRequest } from '../middleware/authMiddleware.js';
import { sendEmail, sendSMS } from '../services/emailService.js';

export const forwardLead = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { target_unit_id, reason } = req.body;
        const user = (req as AuthRequest).user;

        if (!user) { res.status(403).json({ error: 'Auth required' }); return; }

        // Validate target unit exists
        const targetUnit = await db('units').where({ id: target_unit_id }).first();
        if (!targetUnit) {
            res.status(404).json({ error: 'Target unit not found' });
            return;
        }

        // Transaction
        await db.transaction(async (trx: Knex.Transaction) => {
            // Update Lead
            await trx('leads').where({ id }).update({
                assigned_unit_id: target_unit_id
            });

            // Log
            await trx('audit_logs').insert({
                user_id: user.id,
                action: 'FORWARD_LEAD',
                target_lead_id: id,
                metadata: { from_unit: user.unit_id, to_unit: target_unit_id, reason }
            });
        });

        // Notify
        await sendEmail(`sho@${targetUnit.name.replace(/\s+/g, '').toLowerCase()}.gov.in`, "Inbound Lead Transfer", `Lead forwarded from ${user.email} for reason: ${reason}`);

        res.json({ message: 'Lead forwarded successfully' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to forward lead' });
    }
};

export const updateLeadStatus = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { status, reward_action } = req.body; // reward_action: 'RECOMMEND', 'APPROVE', 'CLAIM'
        const user = (req as AuthRequest).user;

        if (!user) { res.status(403).json({ error: 'Auth required' }); return; }

        await db.transaction(async (trx: Knex.Transaction) => {
            const updateData: any = {};

            // Reward Logic
            if (reward_action === 'RECOMMEND') {
                updateData.reward_status = 'RECOMMENDED';
            }

            if (reward_action === 'APPROVE') {
                if (user.role !== 'DCP' && user.role !== 'SPL_CP') {
                    throw new Error("Only DCP+ can approve rewards");
                }
                updateData.reward_status = 'APPROVED';
                updateData.reward_approved_by = user.id;
            }

            if (reward_action === 'CLAIM') {
                updateData.reward_status = 'CLAIMED';
                updateData.status = 'ACTIONED'; // Implicitly resolve
            }

            // Status Actions for Unpublish or General Update
            if (status === 'UNPUBLISH') {
                updateData.is_public = false;
                updateData.status = 'CLOSED';
            } else if (status) {
                updateData.status = status;
            }

            if (Object.keys(updateData).length > 0) {
                await trx('leads').where({ id }).update(updateData);
            }

            // Log
            await trx('audit_logs').insert({
                user_id: user.id,
                action: 'UPDATE_STATUS',
                target_lead_id: id,
                metadata: { updateData }
            });
        });

        res.json({ message: 'Lead status updated' });

    } catch (error: any) {
        console.error(error);
        res.status(500).json({ error: error.message || 'Failed to update status' });
    }
};

export const getLeadDetails = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const lead = await db('leads').where({ id }).first();
        if (!lead) {
            res.status(404).json({ error: 'Lead not found' });
            return;
        }

        const media = await db('media').where({ lead_id: id });
        const mediaWithUrls = media.map((m: any) => {
            let filePath = m.file_path;
            if (filePath.includes('uploads/')) {
                filePath = filePath.split('uploads/')[1];
            }
            return {
                ...m,
                file_path: `${req.protocol}://${req.get('host')}/uploads/${filePath}`
            };
        });

        res.json({ ...lead, media: mediaWithUrls });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

export const pinLead = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const lead = await db('leads').where({ id }).first();
        if (!lead) { res.status(404).json({ error: 'Lead not found' }); return; }

        await db('leads').where({ id }).update({ is_pinned: !lead.is_pinned });
        res.json({ success: true, is_pinned: !lead.is_pinned });
    } catch (error) {
        res.status(500).json({ error: 'Failed to toggle pin' });
    }
};

export const rateLead = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { rating } = req.body;
        if (typeof rating !== 'number' || rating < 0 || rating > 5) {
            res.status(400).json({ error: 'Invalid rating' });
            return;
        }

        await db('leads').where({ id }).update({ intelligence_rating: rating });
        res.json({ success: true, rating });
    } catch (error) {
        res.status(500).json({ error: 'Failed to rate' });
    }
};

export const updateInternalNotes = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { notes } = req.body;

        await db('leads').where({ id }).update({ internal_notes: notes });
        res.json({ success: true, notes });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update notes' });
    }
};
