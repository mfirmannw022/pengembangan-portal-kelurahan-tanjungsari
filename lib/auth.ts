import { APIError, betterAuth } from 'better-auth'
import { eq } from 'drizzle-orm'
import { db, pool } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { getTrustedOrigins } from '@/lib/trusted-origins'

const baseURL =
  process.env.BETTER_AUTH_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.V0_RUNTIME_URL)

export const auth = betterAuth({
  database: pool,
  baseURL,
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 14,
    maxPasswordLength: 128,
    autoSignIn: false,
  },
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: false,
        defaultValue: 'ADMIN',
        input: false,
      },
      active: {
        type: 'boolean',
        required: false,
        defaultValue: true,
        input: false,
      },
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (newSession) => {
          const [accountState] = await db
            .select({ role: user.role, active: user.active })
            .from(user)
            .where(eq(user.id, newSession.userId))
            .limit(1)
          if (!accountState?.active || !['ADMIN', 'SUPER_ADMIN'].includes(accountState.role)) {
            throw new APIError('FORBIDDEN', { message: 'Akun tidak aktif atau tidak memiliki role petugas.' })
          }
        },
      },
    },
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 5,
    storage: 'database',
    customRules: {
      '/sign-in/email': { window: 60, max: 5 },
    },
  },
  session: {
    expiresIn: 60 * 60 * 12,
    updateAge: 60 * 60,
  },
  trustedOrigins: getTrustedOrigins(),
  ...(process.env.NODE_ENV === 'development'
    ? {
        advanced: {
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        },
      }
    : {}),
})
