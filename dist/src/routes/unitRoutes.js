import { Router } from 'express';
import { getUnitHierarchy } from '../controllers/unitController.js';
const router = Router();
router.get('/hierarchy', getUnitHierarchy);
export default router;
//# sourceMappingURL=unitRoutes.js.map