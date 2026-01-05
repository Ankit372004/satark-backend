import { Router } from 'express';
import { submitLead, getLeads, trackLead, getPublicLeads, getPublicLeadDetail, voteLead } from '../controllers/leadController.js';
import { forwardLead, updateLeadStatus, getLeadDetails } from '../controllers/leadActionController.js';
import { assignLead, submitATR } from '../controllers/commandCenterController.js';
import { authenticateToken, checkRole } from '../middleware/authMiddleware.js';
import { checkJurisdiction } from '../middleware/jurisdictionMiddleware.js';

const router = Router();

import { upload } from '../services/mediaService.js';

router.post('/', upload.array('evidence', 10), submitLead);
router.get('/public-leads', getPublicLeads);
router.get('/public-leads/:id', getPublicLeadDetail);
router.post('/public-leads/:id/vote', voteLead);
router.get('/', authenticateToken, getLeads);
router.get('/track/:token', trackLead);
router.get('/:id', authenticateToken, checkJurisdiction, getLeadDetails);

router.post('/:id/forward', authenticateToken, checkJurisdiction, forwardLead);
router.patch('/:id/status', authenticateToken, checkJurisdiction, updateLeadStatus);
router.post('/:id/assign', authenticateToken, checkJurisdiction, assignLead);
router.post('/:id/atr', authenticateToken, checkJurisdiction, submitATR);

export default router;
