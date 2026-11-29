import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { hashPassword } from 'better-auth/crypto'
import { NextResponse } from 'next/server'
import { and, eq, sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/lib/db'
import { account, portalAdminAudit, rateLimit, session, user } from '@/lib/db/schema'
import { getTrustedOrigins } from '@/lib/trusted-origins'

const recoverySchema = z.object({
  email: z.string().trim().email('Masukkan email yang valid.').max(254),
  password: z.string().min(14, 'Kata sandi baru minimal 14 karakter.').max(128),
  token: z.string().trim().min(32, 'Token pemulihan minimal 32 karakter.').max(512),
})

function tokenMatches(candidate: string, expected: string) {
  const a = Buffer.from(candidate.trim())
  const b = Buffer.from(expected.trim())
  return a.length === b.length && timingSafeEqual(a, b)
}

async function allowRecoveryAttempt(request: Request, secret: string) {
  const address = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const key = `recovery:${createHmac('sha256', secret).update(address).digest('hex')}`
  const now = Date.now()
  const [attempt] = await db.insert(rateLimit).values({ id: randomUUID(), key, count: 1, lastRequest: now })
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
  try { originAllowed = !!origin && getTrustedOrigins().includes(new URL(origin).origin) } catch { originAllowed = false }
  if (!originAllowed) {
    console.warn('[admin-recovery] Rejected password recovery request from untrusted origin')
    return NextResponse.json({ error: 'Domain halaman tidak cocok. Buka pemulihan dari halaman login portal.' }, { status: 403 })
  }

  const recoveryToken = process.env.ADMIN_RECOVERY_TOKEN?.trim() ?? ''
  const bootstrapToken = process.env.ADMIN_BOOTSTRAP_TOKEN?.trim() ?? ''
  const authSecret = process.env.BETTER_AUTH_SECRET?.trim() ?? ''
  if (recoveryToken.length < 32 || authSecret.length < 32 || recoveryToken === authSecret || recoveryToken === bootstrapToken) {
    console.error('[admin-recovery] Recovery secret is missing, too short, or reused')
    return NextResponse.json({ error: 'Pemulihan belum aktif. Perbarui ADMIN_RECOVERY_TOKEN di Settings → Vars dengan token acak berbeda minimal 32 karakter.' }, { status: 503 })
  }

  try {
    if (!(await allowRecoveryAttempt(request, authSecret))) {
      return NextResponse.json({ error: 'Terlalu banyak percobaan. Tunggu satu menit sebelum mencoba lagi.' }, { status: 429 })
    }
  } catch (error) {
    console.error('[admin-recovery] Rate limit storage failed:', error)
    return NextResponse.json({ error: 'Penyimpanan sementara tidak tersedia. Coba kembali.' }, { status: 503 })
  }

  const parsed = recoverySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Periksa kembali data formulir.' }, { status: 400 })
  if (!tokenMatches(parsed.data.token, recoveryToken)) {
    console.warn('[admin-recovery] Invalid one-time recovery token submitted')
    return NextResponse.json({ error: 'Token pemulihan tidak cocok. Masukkan ADMIN_RECOVERY_TOKEN dari Settings → Vars.' }, { status: 401 })
  }

  try {
    const email = parsed.data.email.toLowerCase()
    const passwordHash = await hashPassword(parsed.data.password)
    const tokenFingerprint = createHmac('sha256', authSecret).update(recoveryToken).digest('hex')

    const result = await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(42981733)`)
      const [admin] = await tx.select({ id: user.id, active: user.active })
        .from(user).where(and(eq(user.email, email), eq(user.role, 'SUPER_ADMIN'))).limit(1)
      if (!admin) return 'not-found' as const
      if (!admin.active) return 'inactive' as const

      const [used] = await tx.select({ id: portalAdminAudit.id }).from(portalAdminAudit)
        .where(and(
          eq(portalAdminAudit.action, 'superadmin_password_recovery'),
          eq(portalAdminAudit.targetId, admin.id),
          sql`${portalAdminAudit.details}->>'tokenFingerprint' = ${tokenFingerprint}`,
        )).limit(1)
      if (used) return 'already-used' as const

      const [credential] = await tx.update(account)
        .set({ password: passwordHash, updatedAt: new Date() })
        .where(and(eq(account.userId, admin.id), eq(account.providerId, 'credential')))
        .returning({ id: account.id })
      if (!credential) return 'credential-missing' as const

      await tx.delete(session).where(eq(session.userId, admin.id))
      await tx.insert(portalAdminAudit).values({
        id: randomUUID(),
        actorId: admin.id,
        action: 'superadmin_password_recovery',
        targetType: 'user',
        targetId: admin.id,
        details: { tokenFingerprint },
      })
      return 'reset' as const
    })

    if (result === 'not-found') return NextResponse.json({ error: 'Tidak ada akun Super Admin dengan email tersebut.' }, { status: 404 })
    if (result === 'inactive') return NextResponse.json({ error: 'Akun Super Admin sedang dinonaktifkan. Hubungi administrator sistem.' }, { status: 403 })
    if (result === 'already-used') return NextResponse.json({ error: 'Token pemulihan ini sudah digunakan satu kali. Ganti ADMIN_RECOVERY_TOKEN di Settings → Vars dengan nilai acak baru jika perlu reset lagi.' }, { status: 409 })
    if (result === 'credential-missing') return NextResponse.json({ error: 'Akun tidak memiliki kredensial kata sandi. Hubungi administrator sistem.' }, { status: 409 })

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (error) {
    const dbError = error as { code?: string; message?: string }
    console.error('[admin-recovery] Password reset failed', { code: dbError.code ?? 'unknown', message: dbError.message ?? 'unknown' })
    return NextResponse.json({ error: 'Database gagal memperbarui kata sandi. Coba kembali.' }, { status: 503 })
  }
}
