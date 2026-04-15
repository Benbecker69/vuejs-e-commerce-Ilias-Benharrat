const User = require('../models/User')
const Order = require('../models/Order')
const Product = require('../models/Product')

async function stats(_req, res, next) {
  try {
    const [usersCount, productsCount, orders] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.find().sort({ createdAt: -1 }),
    ])

    const totalRevenue = orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + o.totalAmount, 0)

    const ordersCount = orders.length
    const averageBasket = ordersCount > 0 ? totalRevenue / ordersCount : 0

    const now = Date.now()
    const DAY = 24 * 60 * 60 * 1000

    const revenueByDay = Array.from({ length: 7 }, (_, i) => {
      const dayIndex = 6 - i
      const start = now - dayIndex * DAY
      const dateLabel = new Date(start).toISOString().slice(0, 10)
      const dayRevenue = orders
        .filter((o) => {
          const t = new Date(o.createdAt).getTime()
          return t >= start - DAY && t < start && o.paymentStatus === 'paid'
        })
        .reduce((s, o) => s + o.totalAmount, 0)
      return { date: dateLabel, revenue: Math.round(dayRevenue * 100) / 100 }
    })

    const statusDistribution = orders.reduce((acc, o) => {
      acc[o.orderStatus] = (acc[o.orderStatus] || 0) + 1
      return acc
    }, {})

    const productSales = new Map()
    orders.forEach((o) => {
      o.items.forEach((i) => {
        const key = String(i.product)
        const prev = productSales.get(key) || { title: i.title, quantity: 0, revenue: 0 }
        prev.quantity += i.quantity
        prev.revenue += i.unitPrice * i.quantity
        productSales.set(key, prev)
      })
    })
    const topProducts = [...productSales.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
      .map((p) => ({ ...p, revenue: Math.round(p.revenue * 100) / 100 }))

    const recentOrders = orders.slice(0, 5)

    res.json({
      success: true,
      data: {
        usersCount,
        productsCount,
        ordersCount,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        averageBasket: Math.round(averageBasket * 100) / 100,
        revenueByDay,
        statusDistribution,
        topProducts,
        recentOrders,
      },
    })
  } catch (err) {
    next(err)
  }
}

async function listUsers(_req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 })
    res.json({ success: true, count: users.length, data: users })
  } catch (err) {
    next(err)
  }
}

async function updateUserRole(req, res, next) {
  try {
    const { role } = req.body
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' })
    }
    if (String(req.user._id) === String(req.params.id)) {
      return res.status(400).json({ success: false, message: "You can't change your own role" })
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true })
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })
    res.json({ success: true, data: user })
  } catch (err) {
    next(err)
  }
}

async function deleteUser(req, res, next) {
  try {
    if (String(req.user._id) === String(req.params.id)) {
      return res.status(400).json({ success: false, message: "You can't delete your own account" })
    }
    const user = await User.findByIdAndDelete(req.params.id)
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })
    res.json({ success: true, message: 'User deleted' })
  } catch (err) {
    next(err)
  }
}

module.exports = { stats, listUsers, updateUserRole, deleteUser }
