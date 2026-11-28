import { NextResponse } from 'next/server'
import { and, asc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/lib/db'
import { portalData } from '@/lib/db/schema'
import { recordAdminAction } from '@/lib/admin-audit'
import { getAdminSession } from '@/lib/admin-auth'
import { isSameOriginRequest } from '@/lib/request-security'

const categorySchema = z.enum(['lembaga', 'layanan'])
const recordKeySchema = z.string().trim().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/)
const lembagaSchema = z.object({
  lembaga: z.enum(['LPMK', 'RW', 'RT']),
  rw: z.number().int().min(0).max(99),
  rt: z.number().int().min(0).max(99),
  ketua: z.string().trim().min(2).max(120),
  alamat: z.string().trim().min(2).max(240),
  periode: z.string().trim().min(4).max(40),
  telepon: z.string().trim().min(5).max(32),
  jenisKelamin: z.enum(['L', 'P']),
})
const serviceSchema = z.object({
  id: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(3).max(140),
  category: z.enum(['Kependudukan', 'Surat Keterangan', 'Surat Pernyataan', 'Kesejahteraan', 'Usaha']),
  summary: z.string().trim().min(5).max(500),
  requirements: z.array(z.string().trim().min(1).max(240)).min(1).max(30),
  steps: z.array(z.string().trim().min(1).max(400)).min(1).max(30),
  duration: z.string().trim().min(2).max(120),
  fee: z.string().trim().min(2).max(120),
  prompt: z.string().trim().min(5).max(400),
  templates: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
  sourceUrl: z.union([z.string().url().max(500), z.literal('')]).optional(),
})
const dataSchema = z.discriminatedUnion('category', [
  z.object({ category: z.literal('lembaga'), recordKey: recordKeySchema, data: lembagaSchema }),
  z.object({ category: z.literal('layanan'), recordKey: recordKeySchema, data: serviceSchema }),
])

async function hasDuplicateLembaga(recordKey: string, data: z.infer<typeof lembagaSchema>) {
  const existing = await db.select({ recordKey: portalData.recordKey, data: portalData.data })
    .from(portalData).where(eq(portalData.category, 'lembaga'))
  return existing.some((row) => {
    if (row.recordKey === recordKey) return false
    const item = row.data as unknown as z.infer<typeof lembagaSchema>
    return item.lembaga === data.lembaga && item.rw === data.rw && item.rt === data.rt
  })
}

export async function GET(request: Request) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Tidak memiliki akses.' }, { status: 401 })
  const category = categorySchema.safeParse(new URL(request.url).searchParams.get('category'))
  if (!category.success) return NextResponse.json({ error: 'Pilih kategori lembaga atau layanan.' }, { status: 400 })
  const rows = await db.select().from(portalData).where(eq(portalData.category, category.data)).orderBy(asc(portalData.recordKey))
  return NextResponse.json(rows)
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Origin tidak valid.' }, { status: 403 })
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Tidak memiliki akses.' }, { status: 401 })
  const parsed = dataSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Periksa kembali nilai pada formulir.' }, { status: 400 })

  if (parsed.data.category === 'layanan' && parsed.data.recordKey !== parsed.data.data.id) {
    return NextResponse.json({ error: 'ID layanan harus sama dengan kunci data.' }, { status: 400 })
  }
  if (parsed.data.category === 'lembaga' && await hasDuplicateLembaga(parsed.data.recordKey, parsed.data.data)) {
    return NextResponse.json({ error: 'Kombinasi lembaga, RW, dan RT tersebut sudah terdaftar.' }, { status: 409 })
  }

  const [created] = await db.insert(portalData).values({
    category: parsed.data.category,
    recordKey: parsed.data.recordKey,
    data: parsed.data.data,
    updatedAt: new Date(),
  }).onConflictDoNothing().returning({ recordKey: portalData.recordKey })
  if (!created) return NextResponse.json({ error: 'Kunci data sudah digunakan.' }, { status: 409 })

  await recordAdminAction({ actorId: session.user.id, action: 'create_portal_data', targetType: parsed.data.category, targetId: parsed.data.recordKey })
  return NextResponse.json({ ok: true }, { status: 201 })
}

export async function PATCH(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Origin tidak valid.' }, { status: 403 })
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Tidak memiliki akses.' }, { status: 401 })
  const parsed = dataSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Periksa kembali nilai pada formulir.' }, { status: 400 })
  if (parsed.data.category === 'layanan' && parsed.data.recordKey !== parsed.data.data.id) {
    return NextResponse.json({ error: 'ID layanan harus sama dengan kunci data.' }, { status: 400 })
  }
  if (parsed.data.category === 'lembaga' && await hasDuplicateLembaga(parsed.data.recordKey, parsed.data.data)) {
    return NextResponse.json({ error: 'Kombinasi lembaga, RW, dan RT tersebut sudah terdaftar.' }, { status: 409 })
  }

  const [updated] = await db.update(portalData).set({ data: parsed.data.data, updatedAt: new Date() })
    .where(and(eq(portalData.category, parsed.data.category), eq(portalData.recordKey, parsed.data.recordKey)))
    .returning({ recordKey: portalData.recordKey })
  if (!updated) return NextResponse.json({ error: 'Data tidak ditemukan.' }, { status: 404 })
  await recordAdminAction({ actorId: session.user.id, action: 'update_portal_data', targetType: parsed.data.category, targetId: parsed.data.recordKey })
  return NextResponse.json({ ok: true })
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Origin tidak valid.' }, { status: 403 })
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Tidak memiliki akses.' }, { status: 401 })
  const parsed = z.object({ category: categorySchema, recordKey: recordKeySchema }).safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Data yang akan dihapus tidak valid.' }, { status: 400 })

  const [deleted] = await db.delete(portalData).where(and(eq(portalData.category, parsed.data.category), eq(portalData.recordKey, parsed.data.recordKey)))
    .returning({ recordKey: portalData.recordKey })
  if (!deleted) return NextResponse.json({ error: 'Data tidak ditemukan.' }, { status: 404 })
  await recordAdminAction({ actorId: session.user.id, action: 'delete_portal_data', targetType: parsed.data.category, targetId: parsed.data.recordKey })
  return NextResponse.json({ ok: true })
}
