'use client'

import { useState, type FormEvent } from 'react'
import { Database, Pencil, Plus, Trash2 } from 'lucide-react'
import type { Lembaga, Service } from '@/lib/kelurahan-data'

type LembagaRecord = { recordKey: string; data: Lembaga }
type ServiceRecord = { recordKey: string; data: Service }
type PortalRecord = ({ category: 'lembaga' } & LembagaRecord) | ({ category: 'layanan' } & ServiceRecord)

function lines(value: FormDataEntryValue | null) {
  return String(value ?? '').split('\n').map((item) => item.trim()).filter(Boolean)
}

export function AdminPortalDataManager({ initialLembaga, initialLayanan }: {
  initialLembaga: LembagaRecord[]
  initialLayanan: ServiceRecord[]
}) {
  const [records, setRecords] = useState<PortalRecord[]>([
    ...initialLembaga.map((row) => ({ ...row, category: 'lembaga' as const })),
    ...initialLayanan.map((row) => ({ ...row, category: 'layanan' as const })),
  ])
  const [category, setCategory] = useState<'lembaga' | 'layanan'>('lembaga')
  const [editing, setEditing] = useState<PortalRecord | null>(null)
  const [creating, setCreating] = useState(false)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const activeRows = records.filter((row) => row.category === category)

  function switchCategory(next: 'lembaga' | 'layanan') {
    setCategory(next)
    setEditing(null)
    setCreating(false)
    setError('')
    setMessage('')
  }

  function openNew() {
    setEditing(null)
    setCreating(true)
    setError('')
    setMessage('')
  }

  function editRecord(row: PortalRecord) {
    setCategory(row.category)
    setEditing(row)
    setCreating(false)
    setError('')
    setMessage('')
  }

  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    setMessage('')

    let recordKey: string
    let data: Lembaga | Service
    if (category === 'lembaga') {
      data = {
        lembaga: String(values.get('lembaga')) as Lembaga['lembaga'],
        rw: Number(values.get('rw')),
        rt: Number(values.get('rt')),
        ketua: String(values.get('ketua') ?? '').trim(),
        alamat: String(values.get('alamat') ?? '').trim(),
        telepon: String(values.get('telepon') ?? '').trim(),
        periode: String(values.get('periode') ?? '').trim(),
        jenisKelamin: String(values.get('jenisKelamin')) as Lembaga['jenisKelamin'],
      }
      recordKey = editing?.recordKey ?? `${data.lembaga}-${data.rw}-${data.rt}-${crypto.randomUUID().slice(0, 8)}`
    } else {
      const id = String(values.get('id') ?? '').trim()
      data = {
        id,
        title: String(values.get('title') ?? '').trim(),
        category: String(values.get('serviceCategory')) as Service['category'],
        summary: String(values.get('summary') ?? '').trim(),
        requirements: lines(values.get('requirements')),
        steps: lines(values.get('steps')),
        duration: String(values.get('duration') ?? '').trim(),
        fee: String(values.get('fee') ?? '').trim(),
        prompt: String(values.get('prompt') ?? '').trim(),
        templates: String(values.get('templates') ?? '').split(',').map((item) => item.trim()).filter(Boolean),
        sourceUrl: String(values.get('sourceUrl') ?? '').trim() || undefined,
      }
      recordKey = id
    }

    try {
      const response = await fetch('/api/admin/portal-data', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ category, recordKey, data }),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error ?? 'Data tidak dapat disimpan.')
        return
      }
      const saved: PortalRecord = category === 'lembaga'
        ? { category, recordKey, data: data as Lembaga }
        : { category, recordKey, data: data as Service }
      setRecords((current) => editing
        ? current.map((row) => row.category === category && row.recordKey === recordKey ? saved : row)
        : [saved, ...current])
      setEditing(null)
      setCreating(false)
      setMessage(editing ? 'Perubahan berhasil disimpan ke database.' : 'Data baru berhasil ditambahkan ke database.')
    } catch {
      setError('Tidak dapat terhubung ke database. Coba kembali.')
    } finally {
      setPending(false)
    }
  }

  async function deleteRecord(row: PortalRecord) {
    const label = row.category === 'lembaga' ? row.data.ketua : row.data.title
    if (!window.confirm(`Hapus data “${label}” dari database? Data ini juga akan hilang dari portal warga.`)) return
    setPending(true)
    setError('')
    setMessage('')
    try {
      const response = await fetch('/api/admin/portal-data', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ category: row.category, recordKey: row.recordKey }),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error ?? 'Data tidak dapat dihapus.')
        return
      }
      setRecords((current) => current.filter((item) => !(item.category === row.category && item.recordKey === row.recordKey)))
      setMessage('Data dihapus dari database. Perubahan terlihat pada pemuatan portal berikutnya.')
    } catch {
      setError('Tidak dapat terhubung ke database. Coba kembali.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section id="data-portal" className="scroll-mt-8 rounded-3xl border border-border bg-card p-5 sm:p-7">
      <div className="mb-5 flex items-start gap-3">
        <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Database className="size-5" aria-hidden="true" /></span>
        <div><h2 className="text-lg font-semibold">Data wilayah & layanan</h2><p className="text-sm text-muted-foreground">Perubahan disimpan langsung ke Neon dan digunakan portal warga serta asisten.</p></div>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="tablist" aria-label="Kategori data portal">
          <button type="button" role="tab" aria-selected={category === 'lembaga'} onClick={() => switchCategory('lembaga')} className={`rounded-full px-4 py-2 text-sm font-medium ${category === 'lembaga' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground/80 hover:bg-accent'}`}>LPMK, RW & RT</button>
          <button type="button" role="tab" aria-selected={category === 'layanan'} onClick={() => switchCategory('layanan')} className={`rounded-full px-4 py-2 text-sm font-medium ${category === 'layanan' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground/80 hover:bg-accent'}`}>Layanan & syarat</button>
        </div>
        <button type="button" onClick={openNew} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"><Plus className="size-4" aria-hidden="true" />Tambah data</button>
      </div>

      {(creating || editing) && (
        <form key={`${category}-${editing?.recordKey ?? 'new'}`} onSubmit={saveRecord} className="mb-6 grid gap-4 rounded-2xl bg-muted/60 p-4 sm:p-5">
          <h3 className="font-semibold">{editing ? 'Ubah data' : 'Tambah data baru'} · {category === 'lembaga' ? 'Lembaga' : 'Layanan'}</h3>
          {category === 'lembaga' ? (
            <LembagaFields record={editing?.category === 'lembaga' ? editing : null} />
          ) : (
            <ServiceFields record={editing?.category === 'layanan' ? editing : null} />
          )}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => { setCreating(false); setEditing(null) }} className="rounded-xl px-4 py-2 text-sm text-muted-foreground hover:bg-background">Batal</button>
            <button type="submit" disabled={pending} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60">{pending ? 'Menyimpan…' : 'Simpan ke database'}</button>
          </div>
        </form>
      )}
      {message && <p role="status" className="mb-4 text-sm text-primary">{message}</p>}
      {error && !creating && !editing && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-border">
        {category === 'lembaga' ? (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-muted/60 text-xs text-muted-foreground"><tr><th className="px-3 py-3 font-medium">Lembaga</th><th className="px-3 py-3 font-medium">Nama ketua</th><th className="px-3 py-3 font-medium">RW/RT</th><th className="px-3 py-3 font-medium">Alamat</th><th className="px-3 py-3 font-medium">Telepon</th><th className="px-3 py-3 font-medium">Aksi</th></tr></thead>
            <tbody className="divide-y divide-border">
              {(activeRows as LembagaRecord[]).map((row) => <tr key={row.recordKey}>
                <td className="px-3 py-3 font-medium">{row.data.lembaga}</td><td className="px-3 py-3">{row.data.ketua}</td><td className="px-3 py-3">RW {String(row.data.rw).padStart(2, '0')} · RT {String(row.data.rt).padStart(2, '0')}</td><td className="px-3 py-3 text-muted-foreground">{row.data.alamat}</td><td className="px-3 py-3">{row.data.telepon}</td><td className="px-3 py-3"><RecordActions pending={pending} onEdit={() => editRecord({ category: 'lembaga', ...row })} onDelete={() => deleteRecord({ category: 'lembaga', ...row })} /></td>
              </tr>)}
            </tbody>
          </table>
        ) : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-muted/60 text-xs text-muted-foreground"><tr><th className="px-3 py-3 font-medium">Nama layanan</th><th className="px-3 py-3 font-medium">Kategori</th><th className="px-3 py-3 font-medium">Ringkasan</th><th className="px-3 py-3 font-medium">Durasi</th><th className="px-3 py-3 font-medium">Biaya</th><th className="px-3 py-3 font-medium">Aksi</th></tr></thead>
            <tbody className="divide-y divide-border">
              {(activeRows as ServiceRecord[]).map((row) => <tr key={row.recordKey}>
                <td className="px-3 py-3 font-medium">{row.data.title}</td><td className="px-3 py-3">{row.data.category}</td><td className="px-3 py-3 text-muted-foreground">{row.data.summary}</td><td className="px-3 py-3">{row.data.duration}</td><td className="px-3 py-3">{row.data.fee}</td><td className="px-3 py-3"><RecordActions pending={pending} onEdit={() => editRecord({ category: 'layanan', ...row })} onDelete={() => deleteRecord({ category: 'layanan', ...row })} /></td>
              </tr>)}
            </tbody>
          </table>
        )}
        {activeRows.length === 0 && <p className="p-5 text-center text-sm text-muted-foreground">Belum ada data pada kategori ini.</p>}
      </div>
      {message && <p className="mt-3 text-xs text-muted-foreground">Tabel menampilkan data dari Neon.</p>}
    </section>
  )
}

function RecordActions({ pending, onEdit, onDelete }: { pending: boolean; onEdit: () => void; onDelete: () => void }) {
  return <div className="flex gap-2"><button type="button" disabled={pending} onClick={onEdit} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-muted"><Pencil className="size-3.5" aria-hidden="true" />Ubah</button><button type="button" disabled={pending} onClick={onDelete} className="inline-flex items-center gap-1 rounded-lg border border-destructive/25 px-2.5 py-1.5 text-xs text-destructive hover:bg-destructive/5"><Trash2 className="size-3.5" aria-hidden="true" />Hapus</button></div>
}

function LembagaFields({ record }: { record: LembagaRecord | null }) {
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    <label className="space-y-1 text-sm font-medium">Lembaga<select name="lembaga" defaultValue={record?.data.lembaga ?? 'RT'} className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal"><option>RT</option><option>RW</option><option>LPMK</option></select></label>
    <label className="space-y-1 text-sm font-medium">Nomor RW<input name="rw" type="number" min="0" max="99" defaultValue={record?.data.rw ?? 1} required className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
    <label className="space-y-1 text-sm font-medium">Nomor RT<input name="rt" type="number" min="0" max="99" defaultValue={record?.data.rt ?? 1} required className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
    <label className="space-y-1 text-sm font-medium">Jenis kelamin ketua<select name="jenisKelamin" defaultValue={record?.data.jenisKelamin ?? 'L'} className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal"><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></label>
    <label className="space-y-1 text-sm font-medium sm:col-span-2">Nama ketua<input name="ketua" defaultValue={record?.data.ketua ?? ''} minLength={2} maxLength={120} required className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
    <label className="space-y-1 text-sm font-medium sm:col-span-2">Alamat<input name="alamat" defaultValue={record?.data.alamat ?? ''} minLength={2} maxLength={240} required className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
    <label className="space-y-1 text-sm font-medium">Nomor telepon<input name="telepon" defaultValue={record?.data.telepon ?? ''} minLength={5} maxLength={32} required className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
    <label className="space-y-1 text-sm font-medium">Periode jabatan<input name="periode" defaultValue={record?.data.periode ?? '2023 - 2027'} minLength={4} maxLength={40} required className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
  </div>
}

function ServiceFields({ record }: { record: ServiceRecord | null }) {
  return <div className="grid gap-3 sm:grid-cols-2">
    <label className="space-y-1 text-sm font-medium">ID layanan<input name="id" defaultValue={record?.data.id ?? ''} minLength={2} maxLength={80} required readOnly={!!record} className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal disabled:opacity-70" /></label>
    <label className="space-y-1 text-sm font-medium">Judul layanan<input name="title" defaultValue={record?.data.title ?? ''} minLength={3} maxLength={140} required className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
    <label className="space-y-1 text-sm font-medium">Kategori<select name="serviceCategory" defaultValue={record?.data.category ?? 'Surat Keterangan'} className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal"><option>Kependudukan</option><option>Surat Keterangan</option><option>Surat Pernyataan</option><option>Kesejahteraan</option><option>Usaha</option></select></label>
    <label className="space-y-1 text-sm font-medium">Durasi<input name="duration" defaultValue={record?.data.duration ?? '1 hari kerja'} minLength={2} maxLength={120} required className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
    <label className="space-y-1 text-sm font-medium">Biaya<input name="fee" defaultValue={record?.data.fee ?? 'Gratis'} minLength={2} maxLength={120} required className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
    <label className="space-y-1 text-sm font-medium">URL sumber resmi (opsional)<input name="sourceUrl" type="url" defaultValue={record?.data.sourceUrl ?? ''} className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
    <label className="space-y-1 text-sm font-medium sm:col-span-2">Ringkasan<input name="summary" defaultValue={record?.data.summary ?? ''} minLength={5} maxLength={500} required className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
    <label className="space-y-1 text-sm font-medium">Persyaratan <span className="font-normal text-muted-foreground">(satu per baris)</span><textarea name="requirements" defaultValue={record?.data.requirements.join('\n') ?? ''} required rows={5} className="mt-1 block w-full rounded-lg border border-border bg-background p-3 font-normal" /></label>
    <label className="space-y-1 text-sm font-medium">Langkah pengurusan <span className="font-normal text-muted-foreground">(satu per baris)</span><textarea name="steps" defaultValue={record?.data.steps.join('\n') ?? ''} required rows={5} className="mt-1 block w-full rounded-lg border border-border bg-background p-3 font-normal" /></label>
    <label className="space-y-1 text-sm font-medium">Contoh template PDF <span className="font-normal text-muted-foreground">(ID dipisahkan koma)</span><input name="templates" defaultValue={record?.data.templates?.join(', ') ?? ''} className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
    <label className="space-y-1 text-sm font-medium">Pertanyaan untuk asisten<input name="prompt" defaultValue={record?.data.prompt ?? ''} minLength={5} maxLength={400} required className="mt-1 block h-10 w-full rounded-lg border border-border bg-background px-3 font-normal" /></label>
  </div>
}
