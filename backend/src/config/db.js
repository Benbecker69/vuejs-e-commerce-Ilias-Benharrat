const mongoose = require('mongoose')

async function connectDB(uri) {
  if (!uri) throw new Error('MONGODB_URI is not defined')
  mongoose.set('strictQuery', true)
  await mongoose.connect(uri)
  console.log('[db] MongoDB connected')
}

async function disconnectDB() {
  await mongoose.disconnect()
}

module.exports = { connectDB, disconnectDB }
