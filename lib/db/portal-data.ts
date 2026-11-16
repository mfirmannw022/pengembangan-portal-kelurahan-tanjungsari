import 'server-only'
import { asc, eq } from 'drizzle-orm'
import type { Announcement, Lembaga, Pegawai, Service } from '@/lib/kelurahan-data'
import { db } from './index'
import { portalData } from './schema'

export type PortalContent = {
  lembaga: Lembaga[]
  pegawai: Pegawai[]
  layanan: Service[]
  pengumuman: Announcement[]
}

export async function getPortalContent(): Promise<PortalContent> {
  const rows = await db.select().from(portalData).orderBy(asc(portalData.recordKey))
  const byCategory = new Map<string, unknown[]>()
  for (const row of rows) {
    const bucket = byCategory.get(row.category) ?? []
    bucket.push(row.data)
    byCategory.set(row.category, bucket)
  }

  return {
    lembaga: (byCategory.get('lembaga') ?? []) as Lembaga[],
    pegawai: (byCategory.get('pegawai') ?? []) as Pegawai[],
    layanan: (byCategory.get('layanan') ?? []) as Service[],
    pengumuman: (byCategory.get('pengumuman') ?? []) as Announcement[],
  }
}

export async function getPortalCategory(category: string) {
  const rows = await db.select({ data: portalData.data }).from(portalData).where(eq(portalData.category, category))
  return rows.map((row) => row.data)
}
