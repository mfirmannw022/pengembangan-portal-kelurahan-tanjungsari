'use client'

import { useState, type FormEvent } from 'react'
import { KeyRound, UserPlus, UserRoundCog } from 'lucide-react'

type AdminAccount = { id: string; name: string; email: string; role: string; createdAt: string | Date }

export function AdminUserManager({ initialUsers }: { initialUsers: AdminAccount[] }) {
  const [users, setUsers] = useState(initialUsers)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function createAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    setPending(true)
    setError('')
    setMessage('')
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: values.get('name'), email: values.get('email'), password: values.get('password') }),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error ?? 'Akun admin tidak dapat dibuat.')
        return
      }
      setMessage('Akun Admin berhasil dibuat. Sampaikan email dan kata sandi awal kepada petugas secara aman.')
      form.reset()
      window.location.reload()
    } catch {
      setError('Tidak dapat terhubung. Coba kembali.')
    } finally {
      setPending(false)
    }
  }

  async function setRole(id: string, role: 'admin' | 'warga') {
    setPending(true)
    setError('')
    setMessage('')
    try {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ role }),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error ?? 'Peran tidak dapat diubah.')
        return
      }
      setUsers((current) => current.map((item) => item.id === id ? { ...item, role } : item))
      setMessage('Peran akun diperbarui.')
    } catch {
      setError('Tidak dapat terhubung. Coba kembali.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section id="akun-admin" className="scroll-mt-8 rounded-3xl border border-border bg-card p-5 sm:p-7">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary"><UserRoundCog className="size-5" aria-hidden="true" /></span>
        <div><h2 className="text-lg font-semibold">Akun petugas</h2><p className="text-sm text-muted-foreground">Bagian ini hanya tersedia untuk Super Admin.</p></div>
      </div>

      <form onSubmit={createAdmin} className="grid gap-3 rounded-2xl bg-muted/60 p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
        <label className="space-y-1.5 text-sm font-medium">Nama petugas<input name="name" required minLength={2} maxLength={80} className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Email<input name="email" type="email" required maxLength={254} className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Kata sandi awal<input name="password" type="password" required minLength={14} maxLength={128} autoComplete="new-password" className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
        <button disabled={pending} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"><UserPlus className="size-4" aria-hidden="true" />Buat Admin</button>
      </form>
      {message && <p role="status" className="mt-3 text-sm text-primary">{message}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}

      <div className="mt-6 divide-y divide-border rounded-2xl border border-border">
        {users.map((account) => (
          <div key={account.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0"><p className="truncate text-sm font-medium">{account.name}</p><p className="truncate text-xs text-muted-foreground">{account.email}</p></div>
            <label className="flex items-center gap-2 text-xs text-muted-foreground"><KeyRound className="size-3.5" aria-hidden="true" /><span className="sr-only">Peran {account.name}</span>
              <select disabled={pending || account.role === 'superadmin'} aria-label={`Peran ${account.name}`} value={account.role} onChange={(event) => setRole(account.id, event.target.value as 'admin' | 'warga')} className="rounded-lg border border-border bg-background px-2.5 py-2 text-sm text-foreground">
                <option value="admin">Admin aktif</option><option value="warga">Nonaktif</option><option value="superadmin">Super Admin</option>
              </select>
            </label>
          </div>
        ))}
        {users.length === 0 && <p className="p-4 text-sm text-muted-foreground">Belum ada akun admin lain.</p>}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Kata sandi awal tidak disimpan atau ditampilkan kembali. Sampaikan kredensial hanya melalui saluran yang aman.</p>
    </section>
  )
}
