import { Router } from 'express';
import { getStats } from '../controllers/applicationController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(getStats));

export default router;
