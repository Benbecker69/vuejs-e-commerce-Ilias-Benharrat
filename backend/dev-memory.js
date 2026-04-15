/**
 * Demarre le backend avec une base MongoDB en memoire + seed automatique.
 * Pratique quand aucun MongoDB (Docker / service Windows) n'est disponible.
 *
 *   node dev-memory.js
 */

const { MongoMemoryServer } = require('mongodb-memory-server')

async function main() {
  const mongod = await MongoMemoryServer.create()
  const uri = mongod.getUri()
  process.env.MONGODB_URI = uri
  process.env.PORT = process.env.PORT || '3000'
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_grove_change_me'
  process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'
  process.env.CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173'

  console.log('[dev-memory] MongoDB in-memory started at', uri)

  const { connectDB } = require('./src/config/db')
  const Product = require('./src/models/Product')
  const User = require('./src/models/User')

  await connectDB(uri)

  // -- Seed products --
  const seedProducts = [
    {
      title: 'Ethiopian Yirgacheffe', subtitle: 'Single Origin Beans',
      description: 'Bright and floral with notes of jasmine, blueberry, and lemon zest. Light roast, 250g.',
      price: 18.9,
      image: 'https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&w=600',
      category: 'coffee', stock: 50, badge: 'Bestseller', featured: true,
    },
    {
      title: 'Cold Brew Starter Kit', subtitle: 'Everything you need',
      description: 'Premium cold brew kit with a 1L mason jar, fine mesh filter, and our house blend coarse grind.',
      price: 34.5,
      image: 'https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=600',
      category: 'kit', stock: 30, badge: 'New', featured: true,
    },
    {
      title: 'Ceramic Pour-Over Set', subtitle: 'Handcrafted stoneware',
      description: 'Minimalist pour-over dripper with matching cup in matte white. Includes 40 paper filters.',
      price: 52.0,
      image: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=600',
      category: 'accessory', stock: 25, featured: true,
    },
    {
      title: 'Manual Burr Grinder', subtitle: 'Precision hand-ground coffee',
      description: 'Stainless steel conical burr grinder with 18 grind settings. Portable, durable, easy to clean.',
      price: 89.0,
      image: 'https://images.pexels.com/photos/894695/pexels-photo-894695.jpeg?auto=compress&cs=tinysrgb&w=600',
      category: 'accessory', stock: 15,
    },
    {
      title: 'Ceremonial Matcha', subtitle: 'Organic Japanese Uji',
      description: 'First harvest ceremonial grade matcha from Uji, Kyoto. Rich umami, vibrant green, 40g tin.',
      price: 24.9,
      image: 'https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg?auto=compress&cs=tinysrgb&w=600',
      category: 'matcha', stock: 40, badge: 'Organic',
    },
    {
      title: 'Grove Travel Mug', subtitle: 'Double-wall insulated',
      description: 'Keeps your drink hot for 8 hours or cold for 12. Leak-proof lid, 350ml, BPA-free.',
      price: 28.0,
      image: 'https://images.pexels.com/photos/374757/pexels-photo-374757.jpeg?auto=compress&cs=tinysrgb&w=600',
      category: 'accessory', stock: 60,
    },
  ]
  await Product.insertMany(seedProducts)
  console.log(`[dev-memory] Seeded ${seedProducts.length} products`)

  // -- Seed users --
  const seedUsers = [
    { firstName: 'Admin', lastName: 'Grove', email: 'admin@grove.coffee', password: 'admin123', role: 'admin' },
    { firstName: 'Jane', lastName: 'Client', email: 'client@grove.coffee', password: 'client123', role: 'user' },
  ]
  for (const u of seedUsers) {
    // eslint-disable-next-line no-await-in-loop
    await User.create(u)
  }
  console.log('[dev-memory] Seeded users (admin@grove.coffee / client@grove.coffee)')

  // -- Start server --
  const app = require('./src/app')
  app.listen(process.env.PORT, () => {
    console.log(`[dev-memory] API running on http://localhost:${process.env.PORT}`)
  })

  const shutdown = async () => {
    console.log('\n[dev-memory] Shutting down...')
    await mongod.stop()
    process.exit(0)
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

main().catch((err) => {
  console.error('[dev-memory] Fatal:', err)
  process.exit(1)
})
