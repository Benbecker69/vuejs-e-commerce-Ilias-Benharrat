const express = require('express')
const ctrl = require('../controllers/orderController')
const validate = require('../middlewares/validate')
const { authenticate } = require('../middlewares/auth')
const { orderRules } = require('../validators/orderValidator')

const router = express.Router()

// Guest checkout allowed: POST is public.
router.post('/', orderRules, validate, ctrl.create)

// Listing and reading orders is protected.
router.get('/', authenticate, ctrl.list)
router.get('/:id', authenticate, ctrl.getOne)

module.exports = router
