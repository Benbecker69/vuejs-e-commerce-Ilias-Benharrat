require('dotenv').config()
const mongoose = require('mongoose')
const { connectDB, disconnectDB } = require('./config/db')
const Product = require('./models/Product')
const User = require('./models/User')

const seedUsers = [
  {
    firstName: 'Admin',
    lastName: 'Grove',
    email: 'admin@grove.coffee',
    password: 'admin123',
    role: 'admin',
  },
  {
    firstName: 'Jane',
    lastName: 'Client',
    email: 'client@grove.coffee',
    password: 'client123',
    role: 'user',
  },
]

const seedProducts = [
  {
    title: 'Ethiopian Yirgacheffe',
    subtitle: 'Single Origin Beans',
    description:
      'Bright and floral with notes of jasmine, blueberry, and lemon zest. Light roast, 250g.',
    price: 18.9,
    image: 'https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'coffee',
    stock: 50,
    badge: 'Bestseller',
    featured: true,
  },
  {
    title: 'Cold Brew Starter Kit',
    subtitle: 'Everything you need',
    description:
      'Premium cold brew kit with a 1L mason jar, fine mesh filter, and our house blend coarse grind.',
    price: 34.5,
    image: 'https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'kit',
    stock: 30,
    badge: 'New',
    featured: true,
  },
  {
    title: 'Ceramic Pour-Over Set',
    subtitle: 'Handcrafted stoneware',
    description:
      'Minimalist pour-over dripper with matching cup in matte white. Includes 40 paper filters.',
    price: 52.0,
    image: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'accessory',
    stock: 25,
    featured: true,
  },
  {
    title: 'Manual Burr Grinder',
    subtitle: 'Precision hand-ground coffee',
    description:
      'Stainless steel conical burr grinder with 18 grind settings. Portable, durable, easy to clean.',
    price: 89.0,
    image: 'https://images.pexels.com/photos/894695/pexels-photo-894695.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'accessory',
    stock: 15,
  },
  {
    title: 'Ceremonial Matcha',
    subtitle: 'Organic Japanese Uji',
    description:
      'First harvest ceremonial grade matcha from Uji, Kyoto. Rich umami, vibrant green, 40g tin.',
    price: 24.9,
    image: 'https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'matcha',
    stock: 40,
    badge: 'Organic',
  },
  {
    title: 'Grove Travel Mug',
    subtitle: 'Double-wall insulated',
    description:
      'Keeps your drink hot for 8 hours or cold for 12. Leak-proof lid, 350ml, BPA-free.',
    price: 28.0,
    image: 'https://images.pexels.com/photos/374757/pexels-photo-374757.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'accessory',
    stock: 60,
  },
]

async function seed() {
  await connectDB(process.env.MONGODB_URI)
  await Product.deleteMany({})
  const inserted = await Product.insertMany(seedProducts)
  console.log(`[seed] Inserted ${inserted.length} products`)

  await User.deleteMany({})
  for (const u of seedUsers) {
    // eslint-disable-next-line no-await-in-loop
    await User.create(u) // triggers pre('save') hash
  }
  console.log(`[seed] Inserted ${seedUsers.length} users (admin@grove.coffee / client@grove.coffee)`)

  await disconnectDB()
  mongoose.connection.close()
}

seed().catch((err) => {
  console.error('[seed] Error:', err)
  process.exit(1)
})
