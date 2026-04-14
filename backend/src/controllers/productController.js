const Product = require('../models/Product')

async function list(req, res, next) {
  try {
    const { featured, category } = req.query
    const filter = {}
    if (featured === 'true') filter.featured = true
    if (category) filter.category = category
    const products = await Product.find(filter).sort({ createdAt: -1 })
    res.json({ success: true, count: products.length, data: products })
  } catch (err) {
    next(err)
  }
}

async function getOne(req, res, next) {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' })
    res.json({ success: true, data: product })
  } catch (err) {
    next(err)
  }
}

async function create(req, res, next) {
  try {
    const product = await Product.create(req.body)
    res.status(201).json({ success: true, data: product })
  } catch (err) {
    next(err)
  }
}

async function update(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' })
    res.json({ success: true, data: product })
  } catch (err) {
    next(err)
  }
}

async function remove(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id)
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' })
    res.json({ success: true, message: 'Product deleted' })
  } catch (err) {
    next(err)
  }
}

module.exports = { list, getOne, create, update, remove }
