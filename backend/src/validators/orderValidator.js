const { body } = require('express-validator')

const orderRules = [
  body('items').isArray({ min: 1 }).withMessage('Order must contain at least one item'),
  body('items.*.product').isMongoId().withMessage('Invalid product id'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be >= 1'),
  body('customer.firstName').isString().trim().notEmpty().withMessage('First name required'),
  body('customer.lastName').isString().trim().notEmpty().withMessage('Last name required'),
  body('customer.email').isEmail().withMessage('Valid email required'),
  body('customer.address').isString().trim().notEmpty().withMessage('Address required'),
  body('customer.city').isString().trim().notEmpty().withMessage('City required'),
  body('customer.postalCode').isString().trim().notEmpty().withMessage('Postal code required'),
  body('customer.country').isString().trim().notEmpty().withMessage('Country required'),
  body('customer.phone').optional().isString().trim(),
]

module.exports = { orderRules }
