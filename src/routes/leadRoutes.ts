import { Router } from 'express';
import { submitLead, getLeads, trackLead, getPublicLeads, getInternalLeads, getPublicLeadDetail, voteLead } from '../controllers/leadController.js';
import { forwardLead, updateLeadStatus, getLeadDetails, pinLead, rateLead, updateInternalNotes } from '../controllers/leadActionController.js';
import { assignLead, submitATR } from '../controllers/commandCenterController.js';
import { authenticateToken, checkRole, optionalAuthenticateToken } from '../middleware/authMiddleware.js';
import { checkJurisdiction } from '../middleware/jurisdictionMiddleware.js';
import { validateUUID, validateLeadCreation, validateStatusUpdate } from '../middleware/validationMiddleware.js';

const router = Router();

import { upload } from '../services/mediaService.js';

router.post('/', optionalAuthenticateToken, upload.array('evidence', 10), validateLeadCreation, submitLead);
router.get('/public-leads', getPublicLeads);
router.get('/public-leads/:id', validateUUID, getPublicLeadDetail);
router.post('/public-leads/:id/vote', validateUUID, voteLead);
router.get('/internal-leads', authenticateToken, getInternalLeads);
router.get('/', authenticateToken, getLeads);
router.get('/track/:token', trackLead);
router.get('/:id', authenticateToken, checkJurisdiction, validateUUID, getLeadDetails);

router.post('/:id/forward', authenticateToken, checkJurisdiction, validateUUID, forwardLead);
router.patch('/:id/status', authenticateToken, checkJurisdiction, validateUUID, validateStatusUpdate, updateLeadStatus);
router.post('/:id/assign', authenticateToken, checkJurisdiction, validateUUID, assignLead);
router.post('/:id/atr', authenticateToken, checkJurisdiction, validateUUID, submitATR);
router.patch('/:id/pin', authenticateToken, checkJurisdiction, validateUUID, pinLead);
router.patch('/:id/rate', authenticateToken, checkJurisdiction, validateUUID, rateLead);
router.patch('/:id/notes', authenticateToken, checkJurisdiction, validateUUID, updateInternalNotes);

export default router;
