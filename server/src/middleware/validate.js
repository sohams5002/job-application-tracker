import { ApiError } from '../utils/ApiError.js';

/**
 * Runs a validator over the request body and replaces it with the cleaned
 * version. Validation failures become a single 400 with per-field messages.
 */
export function validate(validator) {
  return (req, res, next) => {
    const { errors, data } = validator(req.body ?? {});
    if (Object.keys(errors).length > 0) {
      return next(ApiError.badRequest('Validation failed', errors));
    }
    req.validatedBody = data;
    return next();
  };
}

/** Rejects malformed Mongo ObjectIds before they reach the database layer. */
export function validateObjectId(param = 'id') {
  return (req, res, next) => {
    const value = req.params[param];
    if (!/^[a-f\d]{24}$/i.test(value)) {
      return next(ApiError.badRequest(`Invalid id: ${value}`));
    }
    return next();
  };
}
