import { Router } from 'express';
import {
  changeStatus,
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
} from '../controllers/applicationController.js';
import { validate, validateObjectId } from '../middleware/validate.js';
import {
  validateCreate,
  validateStatusChange,
  validateUpdate,
} from '../validators/applicationValidators.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router
  .route('/')
  .get(asyncHandler(listApplications))
  .post(validate(validateCreate), asyncHandler(createApplication));

router.patch(
  '/:id/status',
  validateObjectId(),
  validate(validateStatusChange),
  asyncHandler(changeStatus)
);

router
  .route('/:id')
  .get(validateObjectId(), asyncHandler(getApplication))
  .patch(validateObjectId(), validate(validateUpdate), asyncHandler(updateApplication))
  .delete(validateObjectId(), asyncHandler(deleteApplication));

export default router;
