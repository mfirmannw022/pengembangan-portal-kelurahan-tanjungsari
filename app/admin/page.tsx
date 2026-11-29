import type { Metadata } from 'next'
import { and, count, desc, eq, gte, inArray, lte } from 'drizzle-orm'
import { AdminDashboard } from '@/components/admin/admin-dashboard'
import { requireAdmin } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { portalActivities, portalAdminAudit, portalData, portalVisitDaily, user } from '@/lib/db/schema'
import type { Lembaga, Service } from '@/lib/kelurahan-data'

export const metadata: Metadata = { title: 'Dashboard Admin | Portal Tanjungsari' }
export const dynamic = 'force-dynamic'

function toUtcDate(date: Date) {
  return date.toISOString().slice(0, 10)
}

export default async function AdminPage() {
  const session = await requireAdmin()
  const today = toUtcDate(new Date())
  const weekStart = toUtcDate(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000))

  const [activities, todayVisits, weekVisits, byPage, adminCount, adminAccounts, auditRows, lembagaRows, layananRows] = await Promise.all([
    db.select().from(portalActivities).orderBy(desc(portalActivities.updatedAt)),
    db.select({ total: count() }).from(portalVisitDaily).where(eq(portalVisitDaily.visitDate, today)),
    db.select({ total: count() }).from(portalVisitDaily).where(and(gte(portalVisitDaily.visitDate, weekStart), lte(portalVisitDaily.visitDate, today))),
    db.select({ page: portalVisitDaily.page, total: count() })
      .from(portalVisitDaily)
      .where(and(gte(portalVisitDaily.visitDate, weekStart), lte(portalVisitDaily.visitDate, today)))
      .groupBy(portalVisitDaily.page),
    session.user.role === 'SUPER_ADMIN'
      ? db.select({ total: count() }).from(user).where(and(inArray(user.role, ['ADMIN', 'SUPER_ADMIN']), eq(user.active, true)))
      : Promise.resolve([{ total: 0 }]),
    session.user.role === 'SUPER_ADMIN'
      ? db.select({ id: user.id, name: user.name, email: user.email, role: user.role, active: user.active, createdAt: user.createdAt })
          .from(user).where(inArray(user.role, ['ADMIN', 'SUPER_ADMIN'])).orderBy(desc(user.createdAt))
      : Promise.resolve([]),
    session.user.role === 'SUPER_ADMIN'
      ? db.select({ id: portalAdminAudit.id, action: portalAdminAudit.action, targetType: portalAdminAudit.targetType, createdAt: portalAdminAudit.createdAt, actorName: user.name })
          .from(portalAdminAudit)
          .leftJoin(user, eq(portalAdminAudit.actorId, user.id))
          .orderBy(desc(portalAdminAudit.createdAt))
          .limit(12)
      : Promise.resolve([]),
    db.select({ recordKey: portalData.recordKey, data: portalData.data }).from(portalData).where(eq(portalData.category, 'lembaga')).orderBy(portalData.recordKey),
    db.select({ recordKey: portalData.recordKey, data: portalData.data }).from(portalData).where(eq(portalData.category, 'layanan')).orderBy(portalData.recordKey),
  ])

  return (
    <AdminDashboard
      name={session.user.name}
      email={session.user.email}
      role={session.user.role}
      currentUserId={session.user.id}
      initialLembaga={lembagaRows.map((row) => ({ recordKey: row.recordKey, data: row.data as unknown as Lembaga }))}
      initialServices={layananRows.map((row) => ({ recordKey: row.recordKey, data: row.data as unknown as Service }))}
      activities={activities.map((item) => ({ ...item, eventDate: item.eventDate ?? null, status: item.status as 'draft' | 'published' | 'archived' }))}
      stats={{
        today: Number(todayVisits[0]?.total ?? 0),
        last7Days: Number(weekVisits[0]?.total ?? 0),
        byPage: byPage.map((row) => ({ page: row.page, count: Number(row.total) })),
      }}
      adminCount={Number(adminCount[0]?.total ?? 0)}
      accounts={adminAccounts.map((account) => ({ ...account, role: account.role as 'ADMIN' | 'SUPER_ADMIN' }))}
      audit={auditRows.map((item) => ({ ...item, actorName: item.actorName ?? 'Admin' }))}
    />
  )
}
