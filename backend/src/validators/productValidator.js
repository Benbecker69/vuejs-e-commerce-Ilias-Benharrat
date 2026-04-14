const { body } = require('express-validator')

const productRules = [
  body('title').isString().trim().isLength({ min: 2 }).withMessage('Title must be at least 2 chars'),
  body('description').isString().trim().isLength({ min: 10 }).withMessage('Description too short'),
  body('price').isFloat({ gt: 0 }).withMessage('Price must be greater than 0'),
  body('image').isString().trim().notEmpty().withMessage('Image is required'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be >= 0'),
  body('category').optional().isString().trim(),
  body('subtitle').optional().isString().trim(),
  body('badge').optional({ nullable: true }).isString().trim(),
  body('featured').optional().isBoolean(),
]

module.exports = { productRules }
