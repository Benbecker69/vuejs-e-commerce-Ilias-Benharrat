const request = require('supertest')
const app = require('../src/app')
const { startDB, stopDB, clearDB } = require('./setup')

beforeAll(startDB)
afterAll(stopDB)
afterEach(clearDB)

describe('Auth flow', () => {
  it('rejects register with invalid email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      firstName: 'John',
      lastName: 'Doe',
      email: 'not-an-email',
      password: '123456',
    })
    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('registers a user and returns a JWT', async () => {
    const res = await request(app).post('/api/auth/register').send({
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'jane@example.com',
      password: 'secret123',
    })
    expect(res.status).toBe(201)
    expect(res.body.token).toBeDefined()
    expect(res.body.user.email).toBe('jane@example.com')
    expect(res.body.user.password).toBeUndefined()
  })

  it('blocks /api/auth/me without token', async () => {
    const res = await request(app).get('/api/auth/me')
    expect(res.status).toBe(401)
  })

  it('returns user info with valid token', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      firstName: 'A',
      lastName: 'B',
      email: 'ab@example.com',
      password: 'secret123',
    })
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${reg.body.token}`)
    expect(res.status).toBe(200)
    expect(res.body.user.email).toBe('ab@example.com')
  })
})
