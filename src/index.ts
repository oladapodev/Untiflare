import { Hono, type Context } from 'hono'
import { contentJson, fromHono, OpenAPIRoute } from 'chanfana'
import { cors } from 'hono/cors'
import { z } from 'zod'

export type Env = {
  DB?: {
    prepare: (query: string) => {
      first: <T = Record<string, unknown>>() => Promise<T | null>
    }
  }
}

export type AppContext = Context<{ Bindings: Env }>

const sanitizeText = (value: string) => value.trim().replace(/\s+/g, ' ')

const registrationSchema = z.object({
  fullName: z.string().min(2, 'Full name must contain at least 2 characters').transform(sanitizeText),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Email must be a valid email address'),
  eventId: z.string().trim().optional(),
  amount: z.number().nonnegative('Amount cannot be negative').optional(),
})

class RootEndpoint extends OpenAPIRoute {
  schema = {
    tags: ['System'],
    responses: {
      '200': {
        description: 'Service root status',
        ...contentJson(
          z.object({
            message: z.string(),
            version: z.string(),
          }),
        ),
      },
    },
  }

  async handle() {
    return {
      message: 'Cloudflare Hono API is running',
      version: '1.0.0',
    }
  }
}

class HealthEndpoint extends OpenAPIRoute {
  schema = {
    tags: ['System'],
    responses: {
      '200': {
        description: 'Health check',
        ...contentJson(
          z.object({
            ok: z.boolean(),
            service: z.string(),
            now: z.string(),
            version: z.string(),
          }),
        ),
      },
    },
  }

  async handle() {
    return {
      ok: true,
      service: 'untiflare-api',
      now: new Date().toISOString(),
      version: '1.0.0',
    }
  }
}

class HelloEndpoint extends OpenAPIRoute {
  schema = {
    tags: ['Demo'],
    responses: {
      '200': {
        description: 'Hello world and optional DB ping',
        ...contentJson(
          z.object({
            status: z.string(),
            source: z.string(),
            data: z.record(z.unknown()),
            now: z.string(),
          }),
        ),
      },
      '500': {
        description: 'Database failure',
        ...contentJson(
          z.object({
            status: z.string(),
            source: z.string(),
            data: z.record(z.unknown()),
            now: z.string(),
          }),
        ),
      },
    },
  }

  async handle(c: AppContext) {
    const db = c.env.DB
    const now = new Date().toISOString()

    if (!db || typeof db.prepare !== 'function') {
      return {
        status: 'ok',
        source: 'fallback-memory',
        data: {
          message: 'Hello from backend. Configure a Cloudflare D1 binding named DB to enable real DB checks.',
        },
        now,
      }
    }

    try {
      const row = await db.prepare('SELECT 1 AS ok').first<{ ok: number }>()

      return {
        status: row ? 'ok' : 'warn',
        source: row ? 'd1' : 'missing',
        data: {
          result: row ?? null,
        },
        now,
      }
    } catch (error) {
      return {
        status: 'error',
        source: 'd1',
        data: {
          message: 'Database ping failed',
          error: error instanceof Error ? error.message : 'Unexpected error',
        },
        now,
      }
    }
  }
}

type RegistrationPayload = {
  fullName: string
  email: string
  eventId?: string
  amount?: number
}

class RegistrationsEndpoint extends OpenAPIRoute {
  schema = {
    tags: ['Demo'],
    request: {
      body: contentJson(
        registrationSchema.extend({
          amount: z.coerce.number().nonnegative('Amount cannot be negative').optional(),
        }),
      ),
    },
    responses: {
      '200': {
        description: 'Registration request accepted',
        ...contentJson(
          z.object({
            status: z.string(),
            provider: z.string(),
            registration: z.object({
              id: z.string(),
              fullName: z.string(),
              email: z.string().email(),
              eventId: z.string().nullable(),
              amount: z.number().nullable(),
              createdAt: z.string(),
            }),
          }),
        ),
      },
      '400': {
        description: 'Validation failed',
        ...contentJson(z.record(z.unknown())),
      },
    },
  }

  async handle(c: AppContext) {
    const data = await this.getValidatedData<typeof this.schema>()

    if (!data.body.fullName || !data.body.email) {
      return c.text('Missing required fields: fullName and email', 400)
    }

    return {
      status: 'received',
      provider: 'pending',
      registration: {
        id: crypto.randomUUID(),
        fullName: data.body.fullName,
        email: data.body.email,
        eventId: data.body.eventId ?? null,
        amount: data.body.amount ?? null,
        createdAt: new Date().toISOString(),
      },
    }
  }
}

const app = new Hono<{ Bindings: Env }>()

app.use(
  '*',
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173', 'http://127.0.0.1:4173'],
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type'],
  }),
)

const openapi = fromHono(app, {
  docs_url: '/docs',
  openapi_url: '/openapi.json',
  schema: {
    info: {
      title: 'Untiflare API',
      version: '1.0.0',
      description: 'Cloudflare Workers API for registrations and demo workflows.',
    },
  },
})

openapi.get('/', RootEndpoint)
openapi.get('/health', HealthEndpoint)
openapi.get('/api/hello', HelloEndpoint)
openapi.post('/api/registrations', RegistrationsEndpoint)

export default app
