import { type Request, type Response } from 'express';
import { type Knex } from 'knex';
import db from '../db/knex.js';
import { type AuthRequest } from '../middleware/authMiddleware.js';
import { sendEmail, sendSMS } from '../services/emailService.js';

export const assignLead = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { assign_to_user_id, priority, instructions } = req.body;
        const user = (req as AuthRequest).user;

        if (!user) { res.status(401).json({ error: 'Unauthorized' }); return; }

        const assignee = await db('users').where({ id: assign_to_user_id }).first();
        if (!assignee) {
            res.status(404).json({ error: 'Assignee not found' });
            return;
        }

        await db.transaction(async (trx: Knex.Transaction) => {
            await trx('leads').where({ id }).update({
                assigned_to_user_id: assign_to_user_id,
                assignment_instructions: instructions,
                assigned_at: new Date(),
                status: 'ASSIGNED',
                priority: priority || 'NORMAL'
            });

            await trx('audit_logs').insert({
                user_id: user.id,
                action: 'ASSIGN_LEAD',
                target_lead_id: id,
                metadata: { assigned_to: assignee.username, priority, instructions }
            });
        });

        // Notify
        const subject = `[Assignment] Lead #${String(id).substring(0, 8)} Assigned to You`;
        const body = `You have been assigned a lead.\nPriority: ${priority}\nInstructions: ${instructions}\n\nPlease review immediately.`;
        await sendEmail(assignee.email, subject, body);

        if (priority === 'URGENT') {
            // Mock SMS
            await sendSMS(assignee.contact || '9999999999', `URGENT: Lead Assigned. Check inbox.`);
        }

        res.json({ message: 'Lead assigned successfully' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to assign lead' });
    }
};

export const submitATR = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { ground_reality, detailed_findings, evidence_quality_rating, recommended_reward, completion_status } = req.body;
        const user = (req as AuthRequest).user;

        if (!user) { res.status(401).json({ error: 'Unauthorized' }); return; }

        await db.transaction(async (trx: Knex.Transaction) => {
            // 1. Save ATR
            await trx('action_reports').insert({
                lead_id: id,
                submitted_by_user_id: user.id,
                ground_reality,
                detailed_findings,
                evidence_quality_rating,
                recommended_reward: recommended_reward || false,
                completion_status
            });

            // 2. Update Lead Status
            let leadStatus = 'ACTIONED';
            if (completion_status === 'CLOSED' || completion_status === 'RESOLVED') {
                leadStatus = 'CLOSED';
            }

            const updateData: any = { status: leadStatus };

            // If reward recommended, update lead status accordingly for review
            if (recommended_reward) {
                updateData.reward_status = 'RECOMMENDED';
            }

            await trx('leads').where({ id }).update(updateData);

            // 3. Audit
            await trx('audit_logs').insert({
                user_id: user.id,
                action: 'SUBMIT_ATR',
                target_lead_id: id,
                metadata: { completion_status, recommended_reward }
            });
        });

        res.json({ message: 'Action Taken Report submitted' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to submit ATR' });
    }
};
