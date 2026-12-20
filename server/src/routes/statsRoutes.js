import { Router } from 'express';
import { stats } from '../controllers/applicationController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(stats));

export default router;
