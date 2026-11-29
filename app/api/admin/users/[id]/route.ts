import { NextResponse } from 'next/server'
import { and, count, eq, ne, sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/lib/db'
import { session, user } from '@/lib/db/schema'
import { recordAdminAction } from '@/lib/admin-audit'
import { getAdminSession } from '@/lib/admin-auth'
import { isSameOriginRequest } from '@/lib/request-security'

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Origin tidak valid.' }, { status: 403 })
  const actor = await getAdminSession()
  if (!actor || actor.user.role !== 'SUPER_ADMIN') return NextResponse.json({ error: 'Tidak memiliki akses.' }, { status: 403 })

  const { id } = await context.params
  const parsed = z.object({ role: z.enum(['ADMIN', 'SUPER_ADMIN']).optional(), active: z.boolean().optional() })
    .refine((data) => data.role !== undefined || data.active !== undefined)
    .safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Peran atau status akun tidak valid.' }, { status: 400 })
  if (id === actor.user.id && ((parsed.data.role !== undefined && parsed.data.role !== 'SUPER_ADMIN') || parsed.data.active === false)) {
    return NextResponse.json({ error: 'Akun Super Admin yang sedang dipakai tidak dapat diturunkan perannya atau dinonaktifkan.' }, { status: 400 })
  }

  try {
    const result = await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(42981732)`)
      const [target] = await tx.select({ role: user.role, active: user.active }).from(user).where(eq(user.id, id)).limit(1)
      if (!target) return 'not-found' as const

      const nextRole = parsed.data.role ?? target.role
      const nextActive = parsed.data.active ?? target.active
      const removingLastSuperAdmin = target.role === 'SUPER_ADMIN' && target.active &&
        (nextRole !== 'SUPER_ADMIN' || !nextActive)
      if (removingLastSuperAdmin) {
        const [otherSuperAdmins] = await tx.select({ total: count() }).from(user)
          .where(and(eq(user.role, 'SUPER_ADMIN'), eq(user.active, true), ne(user.id, id)))
        if (Number(otherSuperAdmins.total) === 0) return 'last-superadmin' as const
      }

      if (!nextActive) await tx.delete(session).where(eq(session.userId, id))
      await tx.update(user).set({ role: nextRole, active: nextActive, updatedAt: new Date() }).where(eq(user.id, id))
      return 'updated' as const
    })

    if (result === 'not-found') return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 })
    if (result === 'last-superadmin') return NextResponse.json({ error: 'Harus ada minimal satu Super Admin aktif.' }, { status: 409 })

    await recordAdminAction({ actorId: actor.user.id, action: 'update_admin_account', targetType: 'user', targetId: id, details: parsed.data })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[admin-users] Account update failed:', error)
    return NextResponse.json({ error: 'Perubahan akun gagal disimpan.' }, { status: 503 })
  }
}
