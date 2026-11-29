'use client'

import { useState, type FormEvent } from 'react'
import { KeyRound, UserPlus, UserRoundCog } from 'lucide-react'

type AdminAccount = { id: string; name: string; email: string; role: 'ADMIN' | 'SUPER_ADMIN'; active: boolean; createdAt: string | Date }

export function AdminUserManager({ initialUsers, currentUserId }: { initialUsers: AdminAccount[]; currentUserId: string }) {
  const [users, setUsers] = useState(initialUsers)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    setPending(true)
    setError('')
    setMessage('')
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: values.get('name'),
          email: values.get('email'),
          password: values.get('password'),
          role: values.get('role'),
        }),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error ?? 'Akun tidak dapat dibuat.')
        return
      }
      const newAccount: AdminAccount = {
        id: result.id,
        name: String(values.get('name')),
        email: String(values.get('email')).trim().toLowerCase(),
        role: values.get('role') === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : 'ADMIN',
        active: true,
        createdAt: new Date(),
      }
      setUsers((current) => [newAccount, ...current])
      setMessage(`Akun ${newAccount.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'} berhasil dibuat. Sampaikan kredensial awal melalui saluran aman.`)
      form.reset()
    } catch {
      setError('Tidak dapat terhubung. Coba kembali.')
    } finally {
      setPending(false)
    }
  }

  async function updateAccount(id: string, changes: { role?: 'ADMIN' | 'SUPER_ADMIN'; active?: boolean }) {
    setPending(true)
    setError('')
    setMessage('')
    try {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(changes),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error ?? 'Akun tidak dapat diperbarui.')
        return
      }
      setUsers((current) => current.map((item) => item.id === id ? { ...item, ...changes } : item))
      setMessage('Perubahan akun berhasil disimpan.')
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
        <div><h2 className="text-lg font-semibold">Manajemen akun petugas</h2><p className="text-sm text-muted-foreground">Khusus Super Admin. Hanya ada role ADMIN dan SUPER_ADMIN.</p></div>
      </div>

      <form onSubmit={createAccount} className="grid gap-3 rounded-2xl bg-muted/60 p-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_180px_auto] sm:items-end">
        <label className="space-y-1.5 text-sm font-medium">Nama lengkap<input name="name" required minLength={2} maxLength={80} className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Email<input name="email" type="email" required maxLength={254} className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Kata sandi awal<input name="password" type="password" required minLength={14} maxLength={128} autoComplete="new-password" className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
        <label className="space-y-1.5 text-sm font-medium">Peran<select name="role" defaultValue="ADMIN" className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal"><option value="ADMIN">ADMIN</option><option value="SUPER_ADMIN">SUPER_ADMIN</option></select></label>
        <button disabled={pending} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"><UserPlus className="size-4" aria-hidden="true" />Buat akun</button>
      </form>
      {message && <p role="status" className="mt-3 text-sm text-primary">{message}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="bg-muted/60 text-xs text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Nama</th><th className="px-4 py-3 font-medium">Email</th><th className="px-4 py-3 font-medium">Role</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Aksi</th></tr></thead>
          <tbody className="divide-y divide-border">
            {users.map((account) => {
              const isSelf = account.id === currentUserId
              return (
                <tr key={account.id}>
                  <td className="px-4 py-3 font-medium">{account.name}{isSelf && <span className="ml-2 text-xs text-muted-foreground">(Anda)</span>}</td>
                  <td className="px-4 py-3 text-muted-foreground">{account.email}</td>
                  <td className="px-4 py-3">
                    <label><span className="sr-only">Role untuk {account.name}</span>
                      <select disabled={pending || isSelf} aria-label={`Role untuk ${account.name}`} value={account.role} onChange={(event) => updateAccount(account.id, { role: event.target.value as 'ADMIN' | 'SUPER_ADMIN' })} className="rounded-lg border border-border bg-background px-2.5 py-2 text-sm disabled:opacity-60">
                        <option value="ADMIN">ADMIN</option><option value="SUPER_ADMIN">SUPER_ADMIN</option>
                      </select>
                    </label>
                  </td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${account.active ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-muted text-muted-foreground'}`}>{account.active ? 'Aktif' : 'Nonaktif'}</span></td>
                  <td className="px-4 py-3"><button type="button" disabled={pending || isSelf} onClick={() => updateAccount(account.id, { active: !account.active })} className="rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50">{account.active ? 'Nonaktifkan' : 'Aktifkan'}</button></td>
                </tr>
              )
            })}
            {users.length === 0 && <tr><td colSpan={5} className="p-5 text-center text-sm text-muted-foreground">Belum ada akun petugas lain.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><KeyRound className="size-3.5" aria-hidden="true" />Kata sandi awal tidak ditampilkan kembali. Bagikan kredensial melalui saluran aman.</p>
    </section>
  )
}
