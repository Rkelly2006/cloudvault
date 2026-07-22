const { validationResult } = require('express-validator');

/**
 * Runs express-validator chains and returns 422 with the formatted errors.
 * Usage: router.post('/x', [...validators], validate, controller)
 */
module.exports = function validate(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  return res.status(422).json({
    success: false,
    message: 'Validation failed',
    errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
  });
};
