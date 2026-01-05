import { type Request, type Response } from 'express';
import db from '../db/knex.js';

export const getUnitHierarchy = async (req: Request, res: Response) => {
    try {
        // Fetch all units
        const units = await db('units').select('*').timeout(2000); // 2s timeout

        const districts = units.filter((u: any) => u.type === 'DISTRICT');
        const subDivisions = units.filter((u: any) => u.type === 'SUB_DIVISION');
        const policeStations = units.filter((u: any) => u.type === 'POLICE_STATION');

        res.json({ districts, subDivisions, policeStations });
    } catch (error) {
        console.warn("Database unavailable, returning mock data for hierarchy.");

        // Mock Data Fallback
        const mockUnits = [
            { id: 'u1', name: 'South District', type: 'DISTRICT', parent_unit_id: 'hq' },
            { id: 'u2', name: 'New Delhi District', type: 'DISTRICT', parent_unit_id: 'hq' },
            { id: 'u3', name: 'Hauz Khas SD', type: 'SUB_DIVISION', parent_unit_id: 'u1' },
            { id: 'u4', name: 'PS Hauz Khas', type: 'POLICE_STATION', parent_unit_id: 'u3' },
            { id: 'u5', name: 'PS Saket', type: 'POLICE_STATION', parent_unit_id: 'u3' },
            { id: 'u6', name: 'Connaught Place SD', type: 'SUB_DIVISION', parent_unit_id: 'u2' },
            { id: 'u7', name: 'PS Connaught Place', type: 'POLICE_STATION', parent_unit_id: 'u6' }
        ];

        res.json({
            districts: mockUnits.filter(u => u.type === 'DISTRICT'),
            subDivisions: mockUnits.filter(u => u.type === 'SUB_DIVISION'),
            policeStations: mockUnits.filter(u => u.type === 'POLICE_STATION')
        });
    }
};
