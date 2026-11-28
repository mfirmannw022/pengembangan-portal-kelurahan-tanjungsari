import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { hashPassword } from 'better-auth/crypto'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { account, rateLimit, user } from '@/lib/db/schema'
import { getTrustedOrigins } from '@/lib/trusted-origins'

const setupSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(80),
  email: z.string().trim().email('Masukkan email yang valid.').max(254),
  password: z.string().min(14, 'Kata sandi minimal 14 karakter.').max(128),
  token: z.string().trim().min(32, 'Token penyiapan minimal 32 karakter.').max(512),
})

function tokenMatches(candidate: string, expected: string) {
  const candidateBuffer = Buffer.from(candidate.trim())
  const expectedBuffer = Buffer.from(expected.trim())
  return candidateBuffer.length === expectedBuffer.length && timingSafeEqual(candidateBuffer, expectedBuffer)
}

async function allowBootstrapAttempt(request: Request, secret: string) {
  const address = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const key = `bootstrap:${createHmac('sha256', secret).update(address).digest('hex')}`
  const now = Date.now()
  const [attempt] = await db.insert(rateLimit)
    .values({ id: randomUUID(), key, count: 1, lastRequest: now })
    .onConflictDoUpdate({
      target: rateLimit.key,
      set: {
        count: sql`case when ${rateLimit.lastRequest} < ${now - 60_000} then 1 else ${rateLimit.count} + 1 end`,
        lastRequest: now,
      },
    })
    .returning({ count: rateLimit.count })
  return Number(attempt?.count ?? 1) <= 5
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  let originAllowed = false
  try {
    originAllowed = !!origin && getTrustedOrigins().includes(new URL(origin).origin)
  } catch {
    originAllowed = false
  }
  if (!originAllowed) {
    let originHost = 'missing'
    try { originHost = origin ? new URL(origin).host : 'missing' } catch { originHost = 'invalid' }
    console.warn('[admin-bootstrap] Rejected setup request from untrusted origin', { originHost })
    return NextResponse.json(
      { error: 'Domain halaman tidak cocok dengan preview ini. Buka ulang /admin/setup dari portal yang sama.' },
      { status: 403 },
    )
  }

  const token = process.env.ADMIN_BOOTSTRAP_TOKEN?.trim() ?? ''
  const authSecret = process.env.BETTER_AUTH_SECRET?.trim() ?? ''
  if (token.length < 32 || authSecret.length < 32 || token === authSecret) {
    console.error('[admin-bootstrap] Setup secrets are missing, too short, or reused')
    return NextResponse.json(
      { error: 'Konfigurasi token setup belum aman. Periksa kedua variabel rahasia proyek.' },
      { status: 503 },
    )
  }

  try {
    if (!(await allowBootstrapAttempt(request, authSecret))) {
      return NextResponse.json({ error: 'Terlalu banyak percobaan penyiapan. Tunggu satu menit sebelum mencoba lagi.' }, { status: 429 })
    }
  } catch (error) {
    console.error('[admin-bootstrap] Bootstrap rate limit storage failed:', error)
    return NextResponse.json({ error: 'Penyimpanan sementara tidak tersedia. Coba kembali.' }, { status: 503 })
  }

  const body = await request.json().catch(() => null)
  const parsed = setupSchema.safeParse(body)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return NextResponse.json({ error: issue?.message ?? 'Periksa kembali nama, email, kata sandi, dan token.' }, { status: 400 })
  }
  if (!tokenMatches(parsed.data.token, token)) {
    console.warn('[admin-bootstrap] Invalid one-time bootstrap token submitted')
    return NextResponse.json({ error: 'Token penyiapan tidak cocok. Salin ulang nilainya dari Settings → Vars.' }, { status: 401 })
  }

  try {
    const passwordHash = await hashPassword(parsed.data.password)
    const email = parsed.data.email.toLowerCase()
    const adminId = crypto.randomUUID()
    const now = new Date()

    const result = await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(42981731)`)
      const existingSuperAdmin = await tx.select({ id: user.id }).from(user).where(eq(user.role, 'SUPER_ADMIN')).limit(1)
      if (existingSuperAdmin.length) return 'setup-complete' as const

      const existingEmail = await tx.select({ id: user.id }).from(user).where(eq(user.email, email)).limit(1)
      if (existingEmail.length) return 'email-exists' as const

      await tx.insert(user).values({
        id: adminId,
        name: parsed.data.name,
        email,
        emailVerified: true,
        role: 'SUPER_ADMIN',
        active: true,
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
      return 'created' as const
    })

    if (result === 'setup-complete') {
      return NextResponse.json({ error: 'Super Admin pertama sudah dibuat. Silakan masuk melalui halaman login.' }, { status: 409 })
    }
    if (result === 'email-exists') {
      return NextResponse.json({ error: 'Email tersebut sudah dipakai akun lain. Gunakan email lain.' }, { status: 409 })
    }

    return NextResponse.json({ ok: true, message: 'Super Admin berhasil dibuat. Silakan masuk.' }, { status: 201 })
  } catch (error) {
    const databaseError = error as { code?: string; message?: string }
    console.error('[admin-bootstrap] Neon account creation failed', {
      code: databaseError.code ?? 'unknown',
      message: databaseError.message ?? 'No database error message',
    })
    if (databaseError.code === '23505') {
      return NextResponse.json({ error: 'Email sudah terdaftar. Gunakan alamat email lain.' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Database tidak dapat menyimpan akun saat ini. Coba kembali; jika berlanjut, hubungi pengelola.' }, { status: 503 })
  }
}
