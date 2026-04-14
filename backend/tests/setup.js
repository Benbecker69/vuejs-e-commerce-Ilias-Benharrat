const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')

process.env.JWT_SECRET = 'test_secret'
process.env.JWT_EXPIRES_IN = '1h'

let mongo

async function startDB() {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
}

async function stopDB() {
  await mongoose.disconnect()
  if (mongo) await mongo.stop()
}

async function clearDB() {
  const collections = mongoose.connection.collections
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({})
  }
}

module.exports = { startDB, stopDB, clearDB }
