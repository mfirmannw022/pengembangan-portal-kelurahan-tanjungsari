import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ShieldCheck } from 'lucide-react'
import { AdminSetupForm } from '@/components/admin/admin-setup-form'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export const metadata: Metadata = { title: 'Penyiapan Super Admin | Portal Tanjungsari' }
export const dynamic = 'force-dynamic'

export default async function AdminSetupPage() {
  const existing = await db.select({ id: user.id }).from(user).where(eq(user.role, 'SUPER_ADMIN')).limit(1)
  if (existing.length) redirect('/admin/login')

  const bootstrapToken = process.env.ADMIN_BOOTSTRAP_TOKEN?.trim() ?? ''
  const authSecret = process.env.BETTER_AUTH_SECRET?.trim() ?? ''
  const bootstrapReady = bootstrapToken.length >= 32 && authSecret.length >= 32 && bootstrapToken !== authSecret

  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/40 px-4 py-10">
      <section className="w-full max-w-lg rounded-3xl border border-border bg-card p-7 shadow-sm sm:p-9">
        <Link href="/" className="text-sm font-semibold tracking-wide text-primary">KELURAHAN TANJUNGSARI</Link>
        <div className="mt-8 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ShieldCheck className="size-6" aria-hidden="true" />
        </div>
        <p className="mt-5 text-sm font-medium text-primary">Pengaturan awal yang hanya sekali</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Buat akun Super Admin</h1>
        {bootstrapReady ? (
          <>
            <p className="mt-2 mb-7 text-sm leading-relaxed text-muted-foreground">
              Akun ini mengelola akun admin dan konten portal. Gunakan email dinas yang dapat Anda akses dan kata sandi unik.
            </p>
            <AdminSetupForm />
          </>
        ) : (
          <p role="alert" className="mt-4 rounded-2xl border border-border bg-muted p-4 text-sm text-muted-foreground">
            Fitur penyiapan belum diaktifkan atau token belum valid. Periksa variabel rahasia proyek, lalu muat ulang halaman ini.
          </p>
        )}
      </section>
    </main>
  )
}
