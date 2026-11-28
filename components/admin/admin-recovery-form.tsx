'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export function AdminRecoveryForm() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const password = String(values.get('password') ?? '')
    const confirmation = String(values.get('confirmation') ?? '')
    setError('')
    if (password !== confirmation) {
      setError('Konfirmasi kata sandi tidak sama.')
      return
    }

    setPending(true)
    try {
      const response = await fetch('/api/admin/recover', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: values.get('email'), password, token: values.get('token') }),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error ?? 'Pemulihan tidak berhasil.')
        return
      }
      router.replace('/admin/login?recovered=success')
    } catch {
      setError('Tidak dapat terhubung. Coba kembali.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block space-y-2 text-sm font-medium" htmlFor="recovery-email">
        Email Super Admin
        <input id="recovery-email" name="email" type="email" autoComplete="username" required maxLength={254} className="h-12 w-full rounded-xl border border-border bg-background px-4 font-normal outline-none focus-visible:ring-2 focus-visible:ring-primary/40" />
      </label>
      <label className="block space-y-2 text-sm font-medium" htmlFor="recovery-password">
        Kata sandi baru
        <input id="recovery-password" name="password" type="password" autoComplete="new-password" required minLength={14} maxLength={128} className="h-12 w-full rounded-xl border border-border bg-background px-4 font-normal outline-none focus-visible:ring-2 focus-visible:ring-primary/40" />
        <span className="block text-xs font-normal text-muted-foreground">Minimal 14 karakter. Buat unik dan jangan bagikan melalui chat.</span>
      </label>
      <label className="block space-y-2 text-sm font-medium" htmlFor="recovery-confirmation">
        Ulangi kata sandi baru
        <input id="recovery-confirmation" name="confirmation" type="password" autoComplete="new-password" required minLength={14} maxLength={128} className="h-12 w-full rounded-xl border border-border bg-background px-4 font-normal outline-none focus-visible:ring-2 focus-visible:ring-primary/40" />
      </label>
      <label className="block space-y-2 text-sm font-medium" htmlFor="recovery-token">
        Token pemulihan satu kali
        <input id="recovery-token" name="token" type="password" autoComplete="off" required minLength={32} maxLength={512} className="h-12 w-full rounded-xl border border-border bg-background px-4 font-normal outline-none focus-visible:ring-2 focus-visible:ring-primary/40" />
        <span className="block text-xs font-normal text-muted-foreground">Masukkan ADMIN_BOOTSTRAP_TOKEN yang Anda gunakan saat membuat Super Admin.</span>
      </label>
      {error && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
      <button type="submit" disabled={pending} className="h-12 w-full rounded-xl bg-primary px-4 font-semibold text-primary-foreground disabled:opacity-60">
        {pending ? 'Memperbarui…' : 'Reset kata sandi Super Admin'}
      </button>
      <p className="text-center text-xs text-muted-foreground">
        Token ini hanya dapat digunakan satu kali.{' '}
        <Link href="/admin/login" className="font-medium text-primary underline-offset-4 hover:underline">Kembali ke login</Link>
      </p>
    </form>
  )
}
