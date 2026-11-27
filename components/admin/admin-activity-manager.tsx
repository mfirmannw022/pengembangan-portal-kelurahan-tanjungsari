'use client'

import { useState, type FormEvent } from 'react'
import { CalendarDays, FilePlus2, Pencil, Radio, Archive } from 'lucide-react'

type ActivityStatus = 'draft' | 'published' | 'archived'
type Activity = {
  id: string
  title: string
  body: string
  category: string
  eventDate: string | null
  status: ActivityStatus
  updatedAt: string | Date
}

const formatDate = (value: string | Date | null) => {
  if (!value) return 'Tanggal belum ditentukan'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value))
}
const statusLabel: Record<ActivityStatus, string> = { draft: 'Draf', published: 'Tayang', archived: 'Arsip' }

export function AdminActivityManager({ initialActivities }: { initialActivities: Activity[] }) {
  const [activities, setActivities] = useState(initialActivities)
  const [editing, setEditing] = useState<Activity | null>(null)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    setPending(true)
    setError('')
    setMessage('')
    const payload = {
      title: String(form.get('title') ?? ''),
      body: String(form.get('body') ?? ''),
      category: String(form.get('category') ?? 'Kegiatan'),
      eventDate: String(form.get('eventDate') ?? '') || null,
      status: (form.get('publish') === 'on' ? 'published' : 'draft') as ActivityStatus,
    }
    try {
      const response = await fetch('/api/admin/activities', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(editing ? { ...payload, id: editing.id } : payload),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error ?? 'Konten tidak dapat disimpan.')
        return
      }
      const now = new Date().toISOString()
      const saved: Activity = { ...payload, id: editing?.id ?? result.id, updatedAt: now }
      setActivities((current) => editing
        ? current.map((item) => item.id === editing.id ? saved : item)
        : [saved, ...current])
      formElement.reset()
      setEditing(null)
      setMessage(payload.status === 'published' ? 'Informasi berhasil dipublikasikan.' : 'Draf berhasil disimpan.')
      window.location.reload()
    } catch {
      setError('Tidak dapat terhubung. Coba kembali.')
    } finally {
      setPending(false)
    }
  }

  async function changeStatus(activity: Activity, status: ActivityStatus) {
    setPending(true)
    setError('')
    try {
      const response = await fetch('/api/admin/activities', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...activity, status }),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error ?? 'Status tidak dapat diubah.')
        return
      }
      setActivities((current) => current.map((item) => item.id === activity.id ? { ...item, status, updatedAt: new Date() } : item))
      setMessage(`Status diperbarui: ${statusLabel[status]}.`)
      window.location.reload()
    } catch {
      setError('Tidak dapat terhubung. Coba kembali.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section id="kegiatan" className="scroll-mt-8 rounded-3xl border border-border bg-card p-5 sm:p-7">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <FilePlus2 className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-semibold">Pengumuman & kegiatan</h2>
          <p className="text-sm text-muted-foreground">Draf hanya terlihat oleh admin. Informasi tayang muncul di portal warga.</p>
        </div>
      </div>

      <form onSubmit={submit} className="grid gap-4 rounded-2xl bg-muted/60 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">
            Judul informasi
            <input name="title" defaultValue={editing?.title ?? ''} key={editing?.id ?? 'new-title'} required minLength={4} maxLength={140} className="h-11 w-full rounded-xl border border-border bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-primary/40" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1.5 text-sm font-medium">
              Jenis
              <select name="category" defaultValue={editing?.category ?? 'Kegiatan'} key={editing?.id ?? 'new-category'} className="h-11 w-full rounded-xl border border-border bg-background px-3 font-normal">
                <option>Kegiatan</option><option>Pengumuman</option><option>Layanan</option><option>Imbauan</option>
              </select>
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Tanggal kegiatan
              <input name="eventDate" type="date" defaultValue={editing?.eventDate ?? ''} key={editing?.id ?? 'new-date'} className="h-11 w-full rounded-xl border border-border bg-background px-3 font-normal" />
            </label>
          </div>
        </div>
        <label className="space-y-1.5 text-sm font-medium">
          Isi informasi
          <textarea name="body" defaultValue={editing?.body ?? ''} key={editing?.id ?? 'new-body'} required minLength={10} maxLength={5000} rows={4} className="w-full resize-y rounded-xl border border-border bg-background p-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-primary/40" />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-foreground/80">
            <input name="publish" type="checkbox" defaultChecked={editing?.status === 'published'} key={editing?.id ?? 'new-publish'} className="size-4 accent-primary" />
            Tampilkan langsung di portal warga
          </label>
          <div className="flex items-center gap-2">
            {editing && <button type="button" onClick={() => setEditing(null)} className="rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-background">Batal edit</button>}
            <button disabled={pending} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
              {pending ? 'Menyimpan…' : editing ? 'Simpan perubahan' : 'Simpan informasi'}
            </button>
          </div>
        </div>
      </form>
      {message && <p role="status" className="mt-3 text-sm text-primary">{message}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}

      <div className="mt-7 space-y-3">
        {activities.length === 0 && <p className="rounded-2xl border border-dashed border-border p-7 text-center text-sm text-muted-foreground">Belum ada kegiatan. Buat informasi pertama melalui formulir di atas.</p>}
        {activities.map((activity) => (
          <article key={activity.id} className="rounded-2xl border border-border p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">{activity.category}</span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${activity.status === 'published' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-muted text-muted-foreground'}`}>{statusLabel[activity.status]}</span>
              </div>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarDays className="size-3.5" aria-hidden="true" />{formatDate(activity.eventDate)}</span>
            </div>
            <h3 className="mt-3 font-semibold">{activity.title}</h3>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{activity.body}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => { setEditing(activity); setMessage(''); setError('') }} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted"><Pencil className="size-3.5" aria-hidden="true" />Ubah</button>
              {activity.status !== 'published' && <button type="button" disabled={pending} onClick={() => changeStatus(activity, 'published')} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted"><Radio className="size-3.5" aria-hidden="true" />Publikasikan</button>}
              {activity.status !== 'archived' && <button type="button" disabled={pending} onClick={() => changeStatus(activity, 'archived')} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted"><Archive className="size-3.5" aria-hidden="true" />Arsipkan</button>}
              {activity.status === 'archived' && <button type="button" disabled={pending} onClick={() => changeStatus(activity, 'draft')} className="rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted">Pulihkan sebagai draf</button>}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
