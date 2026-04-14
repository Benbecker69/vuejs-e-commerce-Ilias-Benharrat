const request = require('supertest')
const app = require('../src/app')
const Product = require('../src/models/Product')
const { startDB, stopDB, clearDB } = require('./setup')

beforeAll(startDB)
afterAll(stopDB)
afterEach(clearDB)

describe('GET /api/products', () => {
  it('returns an empty list when no products exist', async () => {
    const res = await request(app).get('/api/products')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toEqual([])
  })

  it('returns seeded products', async () => {
    await Product.create({
      title: 'Test Coffee',
      description: 'A wonderful test roast',
      price: 12.5,
      image: 'https://example.com/x.jpg',
    })
    const res = await request(app).get('/api/products')
    expect(res.status).toBe(200)
    expect(res.body.count).toBe(1)
    expect(res.body.data[0].title).toBe('Test Coffee')
  })
})

describe('POST /api/products', () => {
  it('rejects creation without auth', async () => {
    const res = await request(app).post('/api/products').send({
      title: 'X',
      description: 'short',
      price: -1,
      image: '',
    })
    expect(res.status).toBe(401)
  })
})
