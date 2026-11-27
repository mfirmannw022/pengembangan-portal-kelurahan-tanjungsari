import { createHmac, randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { portalVisitDaily } from '@/lib/db/schema'
import { isSameOriginRequest } from '@/lib/request-security'

const pageSchema = z.object({ page: z.enum(['asisten', 'layanan', 'pengumuman', 'wilayah', 'pengaduan', 'kontak']) })

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return new Response(null, { status: 403 })
  }
  const parsed = pageSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return new Response(null, { status: 400 })

  const secret = process.env.BETTER_AUTH_SECRET
  if (!secret) return new Response(null, { status: 503 })

  const visitIdHash = createHmac('sha256', secret).update(randomUUID()).digest('hex')
  await db.insert(portalVisitDaily).values({
    visitDate: new Date().toISOString().slice(0, 10),
    page: parsed.data.page,
    visitorHash: visitIdHash,
  })

  return new Response(null, { status: 204 })
}
