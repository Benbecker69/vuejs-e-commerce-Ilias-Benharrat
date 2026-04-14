const express = require('express')
const ctrl = require('../controllers/authController')
const validate = require('../middlewares/validate')
const { authenticate } = require('../middlewares/auth')
const { registerRules, loginRules } = require('../validators/authValidator')

const router = express.Router()

router.post('/register', registerRules, validate, ctrl.register)
router.post('/login', loginRules, validate, ctrl.login)
router.get('/me', authenticate, ctrl.me)

module.exports = router
