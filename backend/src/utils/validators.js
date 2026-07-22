/**
 * Shared express-validator chains. Keep validation rules out of controllers
 * so we can compose / reuse them across routes.
 */
const { body, param, query } = require('express-validator');

const registerValidator = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name 2-50 chars'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 chars'),
];

const loginValidator = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
];

const forgotValidator = [body('email').isEmail().normalizeEmail()];

const resetValidator = [
  body('token').notEmpty(),
  body('password').isLength({ min: 6 }),
];

const objectIdParam = (name = 'id') =>
  param(name).isMongoId().withMessage(`${name} must be a valid id`);

const paginationQuery = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
];

module.exports = {
  registerValidator,
  loginValidator,
  forgotValidator,
  resetValidator,
  objectIdParam,
  paginationQuery,
};
