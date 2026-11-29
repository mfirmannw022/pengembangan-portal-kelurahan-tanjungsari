import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { ShieldCheck } from 'lucide-react'
import { AdminLoginForm } from '@/components/admin/admin-login-form'
import { auth } from '@/lib/auth'

export const metadata: Metadata = { title: 'Login Admin | Portal Tanjungsari' }

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ recovered?: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() })
  const params = await searchParams
  if ((session?.user.role === 'ADMIN' || session?.user.role === 'SUPER_ADMIN') && session.user.active !== false) redirect('/admin')

  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/40 px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-border bg-card p-7 shadow-sm sm:p-9">
        <Link href="/" className="text-sm font-semibold tracking-wide text-primary">KELURAHAN TANJUNGSARI</Link>
        <div className="mt-8 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ShieldCheck className="size-6" aria-hidden="true" />
        </div>
        <p className="mt-5 text-sm font-medium text-primary">Area petugas</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Masuk ke dashboard admin</h1>
        <p className="mt-2 mb-7 text-sm leading-relaxed text-muted-foreground">
          Gunakan akun yang diundang oleh Super Admin. Akun warga dan pendaftaran publik tidak diaktifkan.
        </p>
        {params.recovered === 'success' && (
          <p role="status" className="mb-5 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">
            Sandi berhasil diperbarui. Masuk menggunakan sandi baru yang Anda buat pada halaman pemulihan.
          </p>
        )}
        <AdminLoginForm />
      </section>
    </main>
  )
}
