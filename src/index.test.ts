import { describe, expect, it } from 'bun:test'

import app, { type Env } from './index'

const apiUrl = 'http://127.0.0.1:8787'

const createDb = (row?: { ok: number } | null) => ({
  DB: {
    prepare: (_query: string) => ({
      first: async <T = { ok: number }>() => (row as unknown as T) ?? null,
    }),
  },
})

describe('Untiflare API', () => {
  it('returns root status', async () => {
    const response = await app.request(new Request(`${apiUrl}/`))

    expect(response.status).toBe(200)

    const payload = await response.json()

    expect(payload.message).toBe('Cloudflare Hono API is running')
    expect(payload.version).toBe('1.0.0')
  })

  it('health endpoint returns service metadata', async () => {
    const response = await app.request(new Request(`${apiUrl}/health`))

    expect(response.status).toBe(200)

    const payload = await response.json()

    expect(payload.ok).toBe(true)
    expect(payload.service).toBe('untiflare-api')
    expect(payload).toHaveProperty('version', '1.0.0')
    expect(typeof payload.now).toBe('string')
  })

  it('hello endpoint uses fallback when no DB binding is set', async () => {
    const response = await app.request(new Request(`${apiUrl}/api/hello`))

    expect(response.status).toBe(200)

    const payload = await response.json()

    expect(payload.status).toBe('ok')
    expect(payload.source).toBe('fallback-memory')
  })

  it('hello endpoint uses DB binding when provided', async () => {
    const response = await app.request(new Request(`${apiUrl}/api/hello`), undefined, createDb({ ok: 1 }) as Env)

    expect(response.status).toBe(200)

    const payload = await response.json()

    expect(payload.source).toBe('d1')
    expect(payload.status).toBe('ok')
    expect(payload.data).toMatchObject({ result: { ok: 1 } })
  })

  it('returns request validation error on registration payload', async () => {
    const response = await app.request(new Request(`${apiUrl}/api/registrations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: '',
        email: 'not-an-email',
      }),
    }))

    expect(response.status).toBe(400)

    const payload = await response.json()

    expect(payload).toHaveProperty('error')
  })

  it('registers attendee and normalizes text fields', async () => {
    const response = await app.request(new Request(`${apiUrl}/api/registrations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: '  Ada   Lovelace  ',
        email: 'A.DA+TEST@Example.COM',
        amount: '120.50',
      }),
    }))

    expect(response.status).toBe(200)

    const payload = await response.json()

    expect(payload.status).toBe('received')
    expect(payload.provider).toBe('pending')
    expect(payload.registration.fullName).toBe('Ada Lovelace')
    expect(payload.registration.email).toBe('a.da+test@example.com')
    expect(payload.registration.amount).toBe(120.5)
  })

  it('exposes openapi spec JSON', async () => {
    const response = await app.request(new Request(`${apiUrl}/openapi.json`))

    expect(response.status).toBe(200)

    const payload = await response.json()

    expect(payload).toHaveProperty('info')
    expect(payload).toHaveProperty('paths')
    expect(payload.paths).toHaveProperty('/health')
  })

  it('exposes docs UI endpoint', async () => {
    const response = await app.request(new Request(`${apiUrl}/docs`))

    expect(response.status).toBe(200)
    expect((response.headers.get('content-type') ?? '').toLowerCase()).toContain('text/html')
  })
})
