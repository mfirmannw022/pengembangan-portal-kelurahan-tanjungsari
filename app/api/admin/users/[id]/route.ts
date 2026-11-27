import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { recordAdminAction } from '@/lib/admin-audit'
import { getAdminSession } from '@/lib/admin-auth'
import { isSameOriginRequest } from '@/lib/request-security'

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Origin tidak valid.' }, { status: 403 })
  }
  const session = await getAdminSession()
  if (!session || session.user.role !== 'superadmin') return NextResponse.json({ error: 'Tidak memiliki akses.' }, { status: 403 })

  const { id } = await context.params
  if (id === session.user.id) return NextResponse.json({ error: 'Peran akun sendiri tidak dapat diubah.' }, { status: 400 })
  const parsed = z.object({ role: z.enum(['admin', 'warga']) }).safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Peran tidak valid.' }, { status: 400 })

  const updated = await db.update(user).set({ role: parsed.data.role, updatedAt: new Date() }).where(eq(user.id, id)).returning({ id: user.id })
  if (!updated.length) return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 })
  await recordAdminAction({ actorId: session.user.id, action: 'change_user_role', targetType: 'user', targetId: id, details: { role: parsed.data.role } })
  return NextResponse.json({ ok: true })
}
