require('dotenv').config()
const app = require('./src/app')
const { connectDB } = require('./src/config/db')

const PORT = process.env.PORT || 3000

async function start() {
  await connectDB(process.env.MONGODB_URI)
  app.listen(PORT, () => {
    console.log(`[server] API running on http://localhost:${PORT}`)
  })
}

start().catch((err) => {
  console.error('[server] Fatal startup error:', err)
  process.exit(1)
})
