'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export function AdminSetupForm() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setError('')
    setPending(true)

    try {
      const response = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          password: formData.get('password'),
          token: formData.get('token'),
        }),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error ?? 'Penyiapan tidak berhasil.')
        return
      }
      router.replace('/admin/login?setup=success')
    } catch {
      setError('Tidak dapat terhubung. Silakan coba kembali.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block space-y-2 text-sm font-medium" htmlFor="setup-name">
        Nama lengkap
        <input id="setup-name" name="name" autoComplete="name" required minLength={2} maxLength={80} className="h-12 w-full rounded-xl border border-border bg-background px-4 font-normal outline-none focus-visible:ring-2 focus-visible:ring-primary/40" />
      </label>
      <label className="block space-y-2 text-sm font-medium" htmlFor="setup-email">
        Email Super Admin
        <input id="setup-email" name="email" type="email" autoComplete="email" required maxLength={254} className="h-12 w-full rounded-xl border border-border bg-background px-4 font-normal outline-none focus-visible:ring-2 focus-visible:ring-primary/40" />
      </label>
      <label className="block space-y-2 text-sm font-medium" htmlFor="setup-password">
        Kata sandi kuat
        <input id="setup-password" name="password" type="password" autoComplete="new-password" required minLength={14} maxLength={128} className="h-12 w-full rounded-xl border border-border bg-background px-4 font-normal outline-none focus-visible:ring-2 focus-visible:ring-primary/40" />
        <span className="block text-xs font-normal text-muted-foreground">Minimal 14 karakter. Gunakan kata sandi unik yang tidak dipakai di layanan lain.</span>
      </label>
      <label className="block space-y-2 text-sm font-medium" htmlFor="setup-token">
        Token penyiapan satu kali
        <input id="setup-token" name="token" type="password" autoComplete="off" required minLength={32} maxLength={512} className="h-12 w-full rounded-xl border border-border bg-background px-4 font-normal outline-none focus-visible:ring-2 focus-visible:ring-primary/40" />
        <span className="block text-xs font-normal text-muted-foreground">Masukkan nilai ADMIN_BOOTSTRAP_TOKEN yang Anda simpan di pengaturan variabel proyek.</span>
      </label>
      {error && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
      <button type="submit" disabled={pending} className="h-12 w-full rounded-xl bg-primary px-4 font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? 'Menyiapkan akun…' : 'Buat Super Admin pertama'}
      </button>
      <p className="text-center text-xs text-muted-foreground">
        Halaman ini hanya dapat digunakan sekali.{' '}
        <Link href="/admin/login" className="font-medium text-primary underline-offset-4 hover:underline">Kembali ke login</Link>
      </p>
    </form>
  )
}
