import { type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db/knex.js';

const bcryptInstance = (bcrypt as any).default || bcrypt;
const jwtInstance = (jwt as any).default || jwt;
import { config } from '../config/env.js';

export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        // Input validation
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // --- DEMO MODE BYPASS ---
        const MOCK_USERS: any = {
            'sho.chanakyapuri@delhipolice.gov.in': { id: 'u3', name: 'SHO Chanakyapuri', role: 'SHO', unit_id: 'u4' },
            'dcp.newdelhi@delhipolice.gov.in': { id: 'u2', name: 'DCP New Delhi', role: 'DCP', unit_id: 'u2' },
            'splcp@delhipolice.gov.in': { id: 'u1', name: 'Spl CP Intelligence', role: 'SPL_CP', unit_id: 'u1' }
        };

        if (password === 'hashed_password_123' && MOCK_USERS[email]) {
            console.warn(`[Demo Mode] Bypassing DB for ${email}`);
            const user = MOCK_USERS[email];
            const token = jwtInstance.sign(
                { id: user.id, role: user.role, unit_id: user.unit_id, email },
                config.jwtSecret,
                { expiresIn: '8h' }
            );
            res.json({
                message: 'Login successful (Demo Mode)',
                token,
                user
            });
            return;
        }
        // ------------------------

        // Find user
        const user = await db('users').where({ email }).first();
        if (!user) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }

        // Check password (In seed we used plain text "hashed_password_123" for demo, handle both for dev convenience)
        let isValid = false;
        if (user.password_hash.startsWith('hashed_')) {
            isValid = user.password_hash === password; // For seeded mock data
        } else {
            isValid = await bcryptInstance.compare(password, user.password_hash);
        }

        if (!isValid) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }

        // Generate Token
        const token = jwtInstance.sign(
            {
                id: user.id,
                role: user.role,
                unit_id: user.unit_id,
                email: user.email
            },
            config.jwtSecret,
            { expiresIn: '8h' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                role: user.role,
                unit_id: user.unit_id
            }
        });

    } catch (error: any) {
        console.error("Login Error:", error);

        // Fallback for Demo Mode if ANY DB error occurs
        // We broadly check if it looks like a connection/db issue, or just default to mock if credentials match specific test users
        const { email, password } = req.body;

        const MOCK_USERS: any = {
            'sho.chanakyapuri@delhipolice.gov.in': { id: 'u3', name: 'SHO Chanakyapuri', role: 'SHO', unit_id: 'u4' },
            'dcp.newdelhi@delhipolice.gov.in': { id: 'u2', name: 'DCP New Delhi', role: 'DCP', unit_id: 'u2' },
            'splcp@delhipolice.gov.in': { id: 'u1', name: 'Spl CP Intelligence', role: 'SPL_CP', unit_id: 'u1' }
        };

        if (password === 'hashed_password_123' && MOCK_USERS[email]) {
            console.warn(`[Mock Login] DB Error encountered(${error.message || 'unknown'}), falling back to Mock User for ${email}`);
            const user = MOCK_USERS[email];
            const token = jwtInstance.sign(
                { id: user.id, role: user.role, unit_id: user.unit_id, email },
                config.jwtSecret,
                { expiresIn: '8h' }
            );
            res.json({
                message: 'Login successful (Demo / Offline Mode)',
                token,
                user
            });
            return;
        }

        res.status(500).json({ error: 'Internal server error' });
    }
};
