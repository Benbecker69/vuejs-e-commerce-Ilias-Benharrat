const mongoose = require('mongoose')

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 2 },
    subtitle: { type: String, default: '', trim: true },
    description: { type: String, required: true, minlength: 10 },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    category: { type: String, default: 'general', trim: true },
    stock: { type: Number, default: 0, min: 0 },
    badge: { type: String, default: null },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
)

productSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString()
    delete ret._id
    return ret
  },
})

module.exports = mongoose.model('Product', productSchema)
