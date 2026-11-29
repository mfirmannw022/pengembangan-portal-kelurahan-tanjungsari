import { db, pool } from '../lib/db/client'
import { portalData } from '../lib/db/schema'
import { SERVICES, ANNOUNCEMENTS } from '../lib/kelurahan-data'
import lembaga from '../lib/data/lembaga.json'
import pegawai from '../lib/data/pegawai.json'

const entries = [
  ...lembaga.map((row, index) => ({ category: 'lembaga', recordKey: `${row.lembaga}-${row.rw}-${row.rt}-${index}`, data: row })),
  ...pegawai.map((row, index) => ({ category: 'pegawai', recordKey: `${index + 1}`, data: row })),
  ...SERVICES.map((row) => ({ category: 'layanan', recordKey: row.id, data: row })),
  ...ANNOUNCEMENTS.map((row) => ({ category: 'pengumuman', recordKey: row.id, data: row })),
]

async function seedPortal() {
  try {
    for (const entry of entries) {
      await db
        .insert(portalData)
        .values(entry)
        .onConflictDoUpdate({
          target: [portalData.category, portalData.recordKey],
          set: { data: entry.data, updatedAt: new Date() },
        })
    }
    console.log(`Seeded ${entries.length} portal records into Neon.`)
  } finally {
    await pool.end()
  }
}

seedPortal().catch((error) => {
  console.error('Failed to seed portal data:', error)
  process.exitCode = 1
})
