'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowUpRight, CalendarDays, ExternalLink, LogOut, ShieldCheck, Users, Eye } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import type { Lembaga, Service } from '@/lib/kelurahan-data'
import { AdminActivityManager } from './admin-activity-manager'
import { AdminPortalDataManager } from './admin-portal-data-manager'
import { AdminUserManager } from './admin-user-manager'

type Activity = {
  id: string
  title: string
  body: string
  category: string
  eventDate: string | null
  status: 'draft' | 'published' | 'archived'
  updatedAt: string | Date
}

type AdminAccount = { id: string; name: string; email: string; role: 'ADMIN' | 'SUPER_ADMIN'; active: boolean; createdAt: string | Date }
type DataRecord<T> = { recordKey: string; data: T }
type DashboardStats = { today: number; last7Days: number; byPage: { page: string; count: number }[] }
type AuditItem = { id: string; action: string; targetType: string; createdAt: string | Date; actorName: string }

const PAGE_LABELS: Record<string, string> = {
  asisten: 'Asisten Tanjungsari',
  layanan: 'Layanan & Syarat',
  pengumuman: 'Pengumuman',
  wilayah: 'Data & Peta Wilayah',
  pengaduan: 'Pengaduan',
  kontak: 'Kontak & Lokasi',
}

const dateTime = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' })

export function AdminDashboard({
  name,
  email,
  role,
  currentUserId,
  initialLembaga,
  initialServices,
  activities,
  stats,
  accounts,
  adminCount,
  audit,
}: {
  name: string
  email: string
  role: 'ADMIN' | 'SUPER_ADMIN'
  currentUserId: string
  initialLembaga: DataRecord<Lembaga>[]
  initialServices: DataRecord<Service>[]
  activities: Activity[]
  stats: DashboardStats
  accounts: AdminAccount[]
  adminCount: number
  audit: AuditItem[]
}) {
  const router = useRouter()

  async function signOut() {
    await authClient.signOut()
    router.replace('/admin/login')
    router.refresh()
  }

  const cards = [
    { label: 'Kunjungan hari ini', value: stats.today, icon: Eye, note: 'Jumlah kunjungan portal hari ini' },
    { label: '7 hari terakhir', value: stats.last7Days, icon: CalendarDays, note: 'Jumlah kunjungan portal' },
    { label: 'Info ditayangkan', value: activities.filter((item) => item.status === 'published').length, icon: ArrowUpRight, note: 'Pengumuman & kegiatan aktif' },
  ]
  if (role === 'SUPER_ADMIN') cards.push({ label: 'Akun admin', value: adminCount, icon: Users, note: 'Dikelola oleh Super Admin' })

  return (
    <main className="min-h-dvh bg-muted/30">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><ShieldCheck className="size-5" aria-hidden="true" /></span>
            <div><p className="text-xs font-semibold tracking-wide text-primary">KELURAHAN TANJUNGSARI</p><h1 className="text-lg font-semibold">Dashboard Pengelola</h1></div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden text-right sm:block"><span className="block text-sm font-medium">{name}</span><span className="block text-xs text-muted-foreground">{email} · {role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'}</span></span>
            <Link href="/" className="inline-flex h-10 items-center gap-2 rounded-xl border border-border px-3 text-sm font-medium hover:bg-muted"><ExternalLink className="size-4" aria-hidden="true" />Portal warga</Link>
            <button type="button" onClick={signOut} className="inline-flex h-10 items-center gap-2 rounded-xl border border-border px-3 text-sm font-medium hover:bg-muted"><LogOut className="size-4" aria-hidden="true" />Keluar</button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
        <section aria-label="Ringkasan portal" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ label, value, icon: Icon, note }) => (
            <article key={label} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-3"><p className="text-sm text-muted-foreground">{label}</p><Icon className="size-4 text-primary" aria-hidden="true" /></div>
              <p className="mt-3 text-3xl font-semibold tabular-nums">{value.toLocaleString('id-ID')}</p>
              <p className="mt-1 text-xs text-muted-foreground">{note}</p>
            </article>
          ))}
        </section>

        <section aria-labelledby="analytics-heading" className="rounded-3xl border border-border bg-card p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div><h2 id="analytics-heading" className="text-lg font-semibold">Aktivitas portal</h2><p className="text-sm text-muted-foreground">Hitungan kunjungan anonim; tidak menyimpan nama maupun alamat IP.</p></div>
            <span className="text-xs text-muted-foreground">Asisten dan halaman dihitung terpisah</span>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stats.byPage.map(({ page, count }) => (
              <div key={page} className="flex items-center justify-between rounded-xl bg-muted/60 px-4 py-3">
                <span className="text-sm">{PAGE_LABELS[page] ?? page}</span><span className="font-semibold tabular-nums">{count.toLocaleString('id-ID')}</span>
              </div>
            ))}
            {stats.byPage.length === 0 && <p className="text-sm text-muted-foreground">Belum ada kunjungan yang tercatat.</p>}
          </div>
        </section>

        <AdminActivityManager initialActivities={activities} />
        <AdminPortalDataManager initialLembaga={initialLembaga} initialLayanan={initialServices} />
        {role === 'SUPER_ADMIN' && <AdminUserManager initialUsers={accounts} currentUserId={currentUserId} />}

        {role === 'SUPER_ADMIN' && <section aria-labelledby="audit-heading" className="rounded-3xl border border-border bg-card p-5 sm:p-7">
          <h2 id="audit-heading" className="text-lg font-semibold">Riwayat perubahan admin</h2>
          <p className="mb-4 text-sm text-muted-foreground">Log tindakan untuk membantu meninjau pembaruan portal.</p>
          {audit.length ? (
            <ul className="divide-y divide-border">
              {audit.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <span><strong className="font-medium">{item.actorName}</strong><span className="text-muted-foreground"> · {item.action.replaceAll('_', ' ')} · {item.targetType}</span></span>
                  <time className="text-xs text-muted-foreground">{dateTime.format(new Date(item.createdAt))}</time>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted-foreground">Belum ada perubahan admin.</p>}
        </section>}
      </div>
    </main>
  )
}
