import { Router } from 'express';
import { changeStatus, create, get, list, remove, update } from '../controllers/applicationController.js';
import { validate, validateId } from '../middleware/validate.js';
import { validateCreate, validateStatus, validateUpdate } from '../validators/applicationValidators.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(list));
router.post('/', validate(validateCreate), asyncHandler(create));
router.get('/:id', validateId, asyncHandler(get));
router.patch('/:id', validateId, validate(validateUpdate), asyncHandler(update));
router.patch('/:id/status', validateId, validate(validateStatus), asyncHandler(changeStatus));
router.delete('/:id', validateId, asyncHandler(remove));

export default router;
