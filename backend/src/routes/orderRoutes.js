const express = require('express')
const ctrl = require('../controllers/orderController')
const validate = require('../middlewares/validate')
const { authenticate, optionalAuth, requireRole } = require('../middlewares/auth')
const { orderRules } = require('../validators/orderValidator')

const router = express.Router()

// Guest checkout allowed but if a token is provided, the order is linked to the user.
router.post('/', optionalAuth, orderRules, validate, ctrl.create)

// Listing and reading orders is protected.
router.get('/', authenticate, ctrl.list)
router.get('/:id', authenticate, ctrl.getOne)
router.patch('/:id/status', authenticate, requireRole('admin'), ctrl.updateStatus)

module.exports = router
