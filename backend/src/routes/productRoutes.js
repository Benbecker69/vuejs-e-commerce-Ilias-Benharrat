const express = require('express')
const ctrl = require('../controllers/productController')
const validate = require('../middlewares/validate')
const { authenticate } = require('../middlewares/auth')
const { productRules } = require('../validators/productValidator')

const router = express.Router()

router.get('/', ctrl.list)
router.get('/:id', ctrl.getOne)

router.post('/', authenticate, productRules, validate, ctrl.create)
router.put('/:id', authenticate, productRules, validate, ctrl.update)
router.delete('/:id', authenticate, ctrl.remove)

module.exports = router
