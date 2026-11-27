import { timingSafeEqual } from 'node:crypto'
import { hashPassword } from 'better-auth/crypto'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { account, user } from '@/lib/db/schema'
import { sql, eq } from 'drizzle-orm'
import { isSameOriginRequest } from '@/lib/request-security'

const setupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(14).max(128),
  token: z.string().min(32).max(512),
})

function tokenMatches(candidate: string, expected: string) {
  const candidateBuffer = Buffer.from(candidate)
  const expectedBuffer = Buffer.from(expected)
  return candidateBuffer.length === expectedBuffer.length && timingSafeEqual(candidateBuffer, expectedBuffer)
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Permintaan tidak dapat diproses.' }, { status: 403 })
  }

  const token = process.env.ADMIN_BOOTSTRAP_TOKEN
  const authSecret = process.env.BETTER_AUTH_SECRET
  if (!token || token.length < 32 || !authSecret || token === authSecret) {
    return NextResponse.json({ error: 'Penyiapan admin belum tersedia.' }, { status: 503 })
  }

  const parsed = setupSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success || !tokenMatches(parsed.data.token, token)) {
    return NextResponse.json({ error: 'Data atau token penyiapan tidak valid.' }, { status: 400 })
  }

  try {
    const passwordHash = await hashPassword(parsed.data.password)
    const email = parsed.data.email.toLowerCase()
    const adminId = crypto.randomUUID()
    const now = new Date()

    const created = await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(42981731)`)
      const existing = await tx.select({ id: user.id }).from(user).where(eq(user.role, 'superadmin')).limit(1)
      if (existing.length > 0) return false

      await tx.insert(user).values({
        id: adminId,
        name: parsed.data.name,
        email,
        emailVerified: true,
        role: 'superadmin',
        createdAt: now,
        updatedAt: now,
      })
      await tx.insert(account).values({
        id: crypto.randomUUID(),
        accountId: adminId,
        providerId: 'credential',
        userId: adminId,
        password: passwordHash,
        createdAt: now,
        updatedAt: now,
      })
      return true
    })

    if (!created) {
      return NextResponse.json({ error: 'Akun Super Admin sudah disiapkan.' }, { status: 409 })
    }

    return NextResponse.json({ ok: true }, { status: 201 })
  } catch (error) {
    console.error('[admin-bootstrap] Super Admin setup failed:', error)
    return NextResponse.json({ error: 'Penyiapan gagal. Periksa email atau coba kembali.' }, { status: 500 })
  }
}
