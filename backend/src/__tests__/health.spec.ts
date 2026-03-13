import { describe, it, expect, vi } from 'vitest'
import request from 'supertest'
import app from '../index'

vi.mock('../db/pool', () => ({
  pool: { end: vi.fn() },
  checkDbConnection: vi.fn().mockResolvedValue(undefined),
}))

describe('GET /health', () => {
  it('should return 200 ok', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ ok: true })
  })
})

describe('GET /health/db', () => {
  it('should return 200 when db is up', async () => {
    const res = await request(app).get('/health/db')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ ok: true, db: 'up' })
  })
})