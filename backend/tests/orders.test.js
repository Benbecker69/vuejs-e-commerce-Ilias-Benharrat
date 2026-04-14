const request = require('supertest')
const app = require('../src/app')
const Product = require('../src/models/Product')
const { startDB, stopDB, clearDB } = require('./setup')

beforeAll(startDB)
afterAll(stopDB)
afterEach(clearDB)

const customer = {
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane@example.com',
  address: '1 rue de Paris',
  city: 'Paris',
  postalCode: '75001',
  country: 'FR',
}

describe('POST /api/orders', () => {
  it('rejects an empty order (validation error)', async () => {
    const res = await request(app).post('/api/orders').send({ items: [], customer })
    expect(res.status).toBe(400)
  })

  it('creates an order with simulated payment', async () => {
    const product = await Product.create({
      title: 'Coffee',
      description: 'Some nice coffee for tests',
      price: 10,
      image: 'https://example.com/i.jpg',
    })

    const res = await request(app)
      .post('/api/orders')
      .send({
        items: [{ product: product.id, quantity: 2 }],
        customer,
      })

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.order.paymentStatus).toBe('paid')
    expect(res.body.order.paymentMethod).toBe('simulated')
    expect(res.body.order.totalAmount).toBe(24.9) // 2*10 + 4.9 shipping
    expect(res.body.payment.reference).toMatch(/^SIM-/)
  })
})
