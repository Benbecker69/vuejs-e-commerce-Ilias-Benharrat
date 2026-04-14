const { body } = require('express-validator')

const registerRules = [
  body('firstName').isString().trim().isLength({ min: 1 }).withMessage('First name required'),
  body('lastName').isString().trim().isLength({ min: 1 }).withMessage('Last name required'),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isString().isLength({ min: 6 }).withMessage('Password min 6 chars'),
]

const loginRules = [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password required'),
]

module.exports = { registerRules, loginRules }
