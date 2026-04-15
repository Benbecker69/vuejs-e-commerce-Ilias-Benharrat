const Order = require('../models/Order')
const Product = require('../models/Product')
const { processPayment } = require('../services/paymentService')

const SHIPPING_FEE = 4.9
const FREE_SHIPPING_THRESHOLD = 40

async function create(req, res, next) {
  try {
    const { items, customer } = req.body

    const productIds = items.map((i) => i.product)
    const products = await Product.find({ _id: { $in: productIds } })
    if (products.length !== items.length) {
      return res.status(400).json({ success: false, message: 'One or more products not found' })
    }

    const productMap = new Map(products.map((p) => [p._id.toString(), p]))
    const orderItems = items.map((i) => {
      const p = productMap.get(i.product)
      return {
        product: p._id,
        title: p.title,
        unitPrice: p.price,
        quantity: i.quantity,
      }
    })

    const subtotal = orderItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
    const totalAmount = Math.round((subtotal + shipping) * 100) / 100

    const payment = await processPayment({ amount: totalAmount })
    if (!payment.success) {
      return res.status(402).json({ success: false, message: 'Payment failed' })
    }

    const order = await Order.create({
      user: req.user ? req.user._id : null,
      items: orderItems,
      customer,
      totalAmount,
      paymentStatus: payment.status,
      paymentMethod: payment.method,
      orderStatus: 'received',
    })

    res.status(201).json({
      success: true,
      message: 'Commande validée avec paiement simulé',
      order,
      payment: { reference: payment.reference, method: payment.method },
    })
  } catch (err) {
    next(err)
  }
}

async function list(req, res, next) {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user._id }
    const orders = await Order.find(filter).sort({ createdAt: -1 })
    res.json({ success: true, count: orders.length, data: orders })
  } catch (err) {
    next(err)
  }
}

async function getOne(req, res, next) {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' })
    if (req.user.role !== 'admin' && String(order.user) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Forbidden' })
    }
    res.json({ success: true, data: order })
  } catch (err) {
    next(err)
  }
}

const ALLOWED_STATUSES = ['received', 'processing', 'shipped', 'delivered', 'cancelled']

async function updateStatus(req, res, next) {
  try {
    const { status } = req.body
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid order status' })
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: status },
      { new: true }
    )
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' })
    res.json({ success: true, data: order })
  } catch (err) {
    next(err)
  }
}

module.exports = { create, list, getOne, updateStatus }
