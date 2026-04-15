const express = require('express')
const ctrl = require('../controllers/adminController')
const { authenticate, requireRole } = require('../middlewares/auth')

const router = express.Router()

router.use(authenticate, requireRole('admin'))

router.get('/stats', ctrl.stats)
router.get('/users', ctrl.listUsers)
router.patch('/users/:id/role', ctrl.updateUserRole)
router.delete('/users/:id', ctrl.deleteUser)

module.exports = router
