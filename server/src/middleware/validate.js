import { ApiError } from '../utils/ApiError.js';

export function validate(validator) {
  return (req, res, next) => {
    const { errors, data } = validator(req.body ?? {});
    if (Object.keys(errors).length) return next(new ApiError(400, 'Validation failed', errors));
    req.validatedBody = data;
    next();
  };
}

export function validateId(req, res, next) {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) return next(new ApiError(400, 'Invalid id'));
  next();
}
