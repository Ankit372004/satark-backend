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
        const { status, reward_action } = req.body; // reward_action: 'RECOMMEND', 'APPROVE'
        const user = (req as AuthRequest).user;

        if (!user) { res.status(403).json({ error: 'Auth required' }); return; }

        await db.transaction(async (trx: Knex.Transaction) => {
            const updateData: any = {};

            if (status) updateData.status = status;

            // Reward Logic
            if (reward_action === 'RECOMMEND') {
                // Check if user allowed (Special Unit Head or similar) - For demo, allow all but Constable
                updateData.reward_status = 'RECOMMENDED';
            }

            if (reward_action === 'APPROVE') {
                if (user.role !== 'DCP' && user.role !== 'SPL_CP') {
                    throw new Error("Only DCP+ can approve rewards");
                }
                updateData.reward_status = 'APPROVED';
                updateData.reward_approved_by = user.id;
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
        res.json(lead);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};
