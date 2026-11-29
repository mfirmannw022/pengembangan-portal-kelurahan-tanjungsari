import { NextResponse } from 'next/server'
import { hashPassword } from 'better-auth/crypto'
import { desc, eq, inArray } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/lib/db'
import { account, user } from '@/lib/db/schema'
import { recordAdminAction } from '@/lib/admin-audit'
import { getAdminSession } from '@/lib/admin-auth'
import { isSameOriginRequest } from '@/lib/request-security'

export async function GET() {
  const session = await getAdminSession()
  if (!session || session.user.role !== 'SUPER_ADMIN') return NextResponse.json({ error: 'Tidak memiliki akses.' }, { status: 403 })
  const users = await db
    .select({ id: user.id, name: user.name, email: user.email, role: user.role, active: user.active, createdAt: user.createdAt })
    .from(user)
    .where(inArray(user.role, ['ADMIN', 'SUPER_ADMIN']))
    .orderBy(desc(user.createdAt))
  return NextResponse.json(users)
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Origin tidak valid.' }, { status: 403 })
  const session = await getAdminSession()
  if (!session || session.user.role !== 'SUPER_ADMIN') return NextResponse.json({ error: 'Tidak memiliki akses.' }, { status: 403 })
  const parsed = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(254),
    password: z.string().min(14).max(128),
    role: z.enum(['ADMIN', 'SUPER_ADMIN']).default('ADMIN'),
  }).safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Nama, email, kata sandi, atau peran tidak valid.' }, { status: 400 })

  const email = parsed.data.email.toLowerCase()
  const exists = await db.select({ id: user.id }).from(user).where(eq(user.email, email)).limit(1)
  if (exists.length) return NextResponse.json({ error: 'Email ini sudah terdaftar.' }, { status: 409 })

  const id = crypto.randomUUID()
  const now = new Date()
  try {
    const passwordHash = await hashPassword(parsed.data.password)
    await db.transaction(async (tx) => {
      await tx.insert(user).values({ id, name: parsed.data.name, email, emailVerified: true, role: parsed.data.role, active: true, createdAt: now, updatedAt: now })
      await tx.insert(account).values({
        id: crypto.randomUUID(), accountId: id, providerId: 'credential', userId: id,
        password: passwordHash, createdAt: now, updatedAt: now,
      })
    })
    await recordAdminAction({ actorId: session.user.id, action: 'create_admin_account', targetType: 'user', targetId: id, details: { role: parsed.data.role } })
    return NextResponse.json({ id }, { status: 201 })
  } catch (error) {
    const databaseError = error as { code?: string; message?: string }
    console.error('[admin-users] Admin account creation failed', { code: databaseError.code ?? 'unknown', message: databaseError.message ?? 'unknown' })
    if (databaseError.code === '23505') return NextResponse.json({ error: 'Email ini sudah terdaftar.' }, { status: 409 })
    return NextResponse.json({ error: 'Database tidak dapat membuat akun saat ini. Coba kembali.' }, { status: 503 })
  }
}
