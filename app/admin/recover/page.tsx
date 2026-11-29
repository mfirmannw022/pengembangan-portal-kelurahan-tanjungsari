import type { Metadata } from 'next'
import Link from 'next/link'
import { ShieldCheck } from 'lucide-react'
import { AdminRecoveryForm } from '@/components/admin/admin-recovery-form'

export const metadata: Metadata = { title: 'Reset Kata Sandi Super Admin | Portal Tanjungsari' }
export const dynamic = 'force-dynamic'

export default function AdminRecoveryPage() {
  const recoveryToken = process.env.ADMIN_RECOVERY_TOKEN?.trim() ?? ''
  const bootstrapToken = process.env.ADMIN_BOOTSTRAP_TOKEN?.trim() ?? ''
  const authSecret = process.env.BETTER_AUTH_SECRET?.trim() ?? ''
  const recoveryReady = recoveryToken.length >= 32 && authSecret.length >= 32 && recoveryToken !== authSecret && recoveryToken !== bootstrapToken

  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/40 px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-border bg-card p-7 shadow-sm sm:p-9">
        <Link href="/" className="text-sm font-semibold tracking-wide text-primary">KELURAHAN TANJUNGSARI</Link>
        <div className="mt-8 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><ShieldCheck className="size-6" aria-hidden="true" /></div>
        <p className="mt-5 text-sm font-medium text-primary">Pemulihan akses</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Reset kata sandi Super Admin</h1>
        {recoveryReady ? (
          <>
            <p className="mt-2 mb-7 text-sm leading-relaxed text-muted-foreground">Gunakan ADMIN_RECOVERY_TOKEN yang tersimpan di Settings → Vars. Token hanya mengizinkan satu reset; semua sesi lama akan dicabut.</p>
            <AdminRecoveryForm />
          </>
        ) : (
          <p role="alert" className="mt-4 rounded-2xl border border-border bg-muted p-4 text-sm text-muted-foreground">
            Pemulihan belum diaktifkan. Pengelola perlu memasang ADMIN_RECOVERY_TOKEN yang acak, minimal 32 karakter, dan berbeda dari token lain pada Settings → Vars.
          </p>
        )}
      </section>
    </main>
  )
}
