const jwt = require('jsonwebtoken')
const User = require('../models/User')

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )
}

async function register(req, res, next) {
  try {
    const { firstName, lastName, email, password } = req.body
    const existing = await User.findOne({ email })
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already in use' })
    }
    const user = await User.create({ firstName, lastName, email, password })
    const token = signToken(user)
    res.status(201).json({ success: true, token, user })
  } catch (err) {
    next(err)
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' })
    const ok = await user.comparePassword(password)
    if (!ok) return res.status(401).json({ success: false, message: 'Invalid credentials' })
    const token = signToken(user)
    res.json({ success: true, token, user })
  } catch (err) {
    next(err)
  }
}

async function me(req, res) {
  res.json({ success: true, user: req.user })
}

module.exports = { register, login, me }
