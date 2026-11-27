import { NextResponse } from 'next/server'
import { z } from 'zod'
import { and, desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { portalActivities } from '@/lib/db/schema'
import { recordAdminAction } from '@/lib/admin-audit'
import { getAdminSession } from '@/lib/admin-auth'
import { isSameOriginRequest } from '@/lib/request-security'

const activitySchema = z.object({
  title: z.string().trim().min(4).max(140),
  body: z.string().trim().min(10).max(5000),
  category: z.enum(['Kegiatan', 'Pengumuman', 'Layanan', 'Imbauan']),
  eventDate: z.string().date().nullable().optional(),
  status: z.enum(['draft', 'published', 'archived']),
})

export async function GET() {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Tidak memiliki akses.' }, { status: 401 })
  const rows = await db.select().from(portalActivities).orderBy(desc(portalActivities.updatedAt))
  return NextResponse.json(rows)
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Origin tidak valid.' }, { status: 403 })
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Tidak memiliki akses.' }, { status: 401 })
  const parsed = activitySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Periksa kembali judul, isi, tanggal, dan status.' }, { status: 400 })

  const id = crypto.randomUUID()
  const now = new Date()
  await db.insert(portalActivities).values({
    ...parsed.data,
    id,
    eventDate: parsed.data.eventDate || null,
    createdBy: session.user.id,
    createdAt: now,
    updatedAt: now,
    publishedAt: parsed.data.status === 'published' ? now : null,
  })
  await recordAdminAction({ actorId: session.user.id, action: 'create_activity', targetType: 'activity', targetId: id, details: { status: parsed.data.status } })
  return NextResponse.json({ id }, { status: 201 })
}

export async function PATCH(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Origin tidak valid.' }, { status: 403 })
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Tidak memiliki akses.' }, { status: 401 })
  const payload = await request.json().catch(() => null)
  const parsed = z.object({ id: z.string().uuid(), ...activitySchema.shape }).safeParse(payload)
  if (!parsed.success) return NextResponse.json({ error: 'Periksa kembali data kegiatan.' }, { status: 400 })

  const { id, ...content } = parsed.data
  const now = new Date()
  const updated = await db
    .update(portalActivities)
    .set({ ...content, eventDate: content.eventDate || null, updatedAt: now, publishedAt: content.status === 'published' ? now : null })
    .where(eq(portalActivities.id, id))
    .returning({ id: portalActivities.id })
  if (!updated.length) return NextResponse.json({ error: 'Kegiatan tidak ditemukan.' }, { status: 404 })
  await recordAdminAction({ actorId: session.user.id, action: 'update_activity', targetType: 'activity', targetId: id, details: { status: content.status } })
  return NextResponse.json({ ok: true })
}
