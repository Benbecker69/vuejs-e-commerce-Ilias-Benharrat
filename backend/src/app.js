const express = require('express')
const cors = require('cors')

const logger = require('./middlewares/logger')
const { notFound, errorHandler } = require('./middlewares/errorHandler')

const productRoutes = require('./routes/productRoutes')
const authRoutes = require('./routes/authRoutes')
const orderRoutes = require('./routes/orderRoutes')
const adminRoutes = require('./routes/adminRoutes')

const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }))
app.use(express.json())
app.use(logger)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'grove-api' })
})

app.use('/api/products', productRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/admin', adminRoutes)

app.use(notFound)
app.use(errorHandler)

module.exports = app
