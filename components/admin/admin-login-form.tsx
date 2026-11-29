'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { authClient } from '@/lib/auth-client'

export function AdminLoginForm() {
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setError('')
    setPending(true)

    try {
      const result = await authClient.signIn.email({
        email: String(formData.get('email') ?? '').trim(),
        password: String(formData.get('password') ?? ''),
        callbackURL: '/admin',
      })

      if (result.error) {
        setError('Email atau kata sandi tidak sesuai, atau akun tidak memiliki akses admin.')
        return
      }

      const sessionResponse = await fetch('/api/auth/get-session', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      })
      const currentSession = await sessionResponse.json().catch(() => null)
      const currentUser = currentSession?.user
      if (
        !sessionResponse.ok ||
        !currentUser ||
        !['ADMIN', 'SUPER_ADMIN'].includes(currentUser.role) ||
        currentUser.active === false
      ) {
        setError('Login diterima, tetapi sesi belum terbaca oleh browser. Muat ulang halaman dan coba lagi; jika tetap gagal, kirim pesan ini tanpa menyertakan sandi atau token.')
        return
      }

      window.location.assign('/admin')
    } catch {
      setError('Tidak dapat menyelesaikan login. Periksa koneksi lalu coba lagi.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <label className="block space-y-2 text-sm font-medium" htmlFor="admin-email">
        Email admin
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
          className="h-12 w-full rounded-xl border border-border bg-background px-4 font-normal outline-none transition focus-visible:ring-2 focus-visible:ring-primary/40"
        />
      </label>
      <label className="block space-y-2 text-sm font-medium" htmlFor="admin-password">
        Kata sandi
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={14}
          maxLength={128}
          className="h-12 w-full rounded-xl border border-border bg-background px-4 font-normal outline-none transition focus-visible:ring-2 focus-visible:ring-primary/40"
        />
      </label>
      {error && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="h-12 w-full rounded-xl bg-primary px-4 font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? 'Memeriksa akses…' : 'Masuk ke dashboard'}
      </button>
      <p className="text-center text-xs text-muted-foreground">
        <Link href="/admin/recover" className="font-medium text-primary underline-offset-4 hover:underline">Lupa kata sandi Super Admin?</Link>
      </p>
      <p className="text-center text-xs text-muted-foreground">
        Halaman khusus petugas Kelurahan Tanjungsari.{' '}
        <Link href="/" className="font-medium text-primary underline-offset-4 hover:underline">Kembali ke portal warga</Link>
      </p>
    </form>
  )
}
