import 'server-only'
import { and, asc, desc, eq } from 'drizzle-orm'
import type { Announcement, Lembaga, Pegawai, Service } from '@/lib/kelurahan-data'
import { db } from './index'
import { portalActivities, portalData } from './schema'

export type PortalContent = {
  lembaga: Lembaga[]
  pegawai: Pegawai[]
  layanan: Service[]
  pengumuman: Announcement[]
}

export async function getPortalContent(): Promise<PortalContent> {
  const [rows, activityRows] = await Promise.all([
    db.select().from(portalData).orderBy(asc(portalData.recordKey)),
    db.select().from(portalActivities).where(eq(portalActivities.status, 'published')).orderBy(desc(portalActivities.publishedAt)),
  ])
  const byCategory = new Map<string, unknown[]>()
  for (const row of rows) {
    const bucket = byCategory.get(row.category) ?? []
    bucket.push(row.data)
    byCategory.set(row.category, bucket)
  }

  const publishedActivities: Announcement[] = activityRows.map((activity) => ({
    id: activity.id,
    title: activity.title,
    date: activity.eventDate ?? activity.publishedAt?.toISOString().slice(0, 10) ?? activity.createdAt.toISOString().slice(0, 10),
    tag: activity.category,
    body: activity.body,
  }))

  return {
    lembaga: (byCategory.get('lembaga') ?? []) as Lembaga[],
    pegawai: (byCategory.get('pegawai') ?? []) as Pegawai[],
    layanan: (byCategory.get('layanan') ?? []) as Service[],
    pengumuman: [...((byCategory.get('pengumuman') ?? []) as Announcement[]), ...publishedActivities],
  }
}

export async function getPortalCategory(category: string) {
  const rows = await db.select({ data: portalData.data }).from(portalData).where(eq(portalData.category, category))
  return rows.map((row) => row.data)
}
