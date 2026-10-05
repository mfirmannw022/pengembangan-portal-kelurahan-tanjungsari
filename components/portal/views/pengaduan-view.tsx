'use client'

import { useState, type FormEvent } from 'react'
import { Phone, Send, Sparkles } from 'lucide-react'
import { KELURAHAN } from '@/lib/kelurahan-data'
import { ViewLayout } from './view-layout'

const CATEGORIES = ['Infrastruktur & Jalan', 'Saluran & Banjir', 'Kebersihan & Sampah', 'Penerangan Jalan', 'Ketertiban', 'Pelayanan Administrasi', 'Lainnya']

const field = 'h-11 w-full rounded-xl border border-input bg-card px-3.5 text-sm outline-none focus:ring-2 focus:ring-ring/40'

export function PengaduanView({ onAsk }: { onAsk: (text: string) => void }) {
  const [form, setForm] = useState({ nama: '', rtrw: '', kategori: CATEGORIES[0], isi: '' })
  const update = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const subject = `Pengaduan Warga: ${form.kategori} (RT/RW ${form.rtrw})`
    const body = `Nama: ${form.nama}\nRT/RW: ${form.rtrw}\nKategori: ${form.kategori}\n\nIsi pengaduan:\n${form.isi}`
    window.location.href = `mailto:${KELURAHAN.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <ViewLayout
      title="Pengaduan Warga"
      description="Sampaikan keluhan lingkungan atau pelayanan. Laporan dikirim ke email resmi kelurahan dan akan ditindaklanjuti petugas."
    >
      <div className="grid gap-6 md:grid-cols-5">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 md:col-span-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="nama" className="text-sm font-medium">Nama</label>
              <input id="nama" required value={form.nama} onChange={update('nama')} className={field} autoComplete="name" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="rtrw" className="text-sm font-medium">RT / RW</label>
              <input id="rtrw" required value={form.rtrw} onChange={update('rtrw')} placeholder="mis. 03/05" className={field} />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="kategori" className="text-sm font-medium">Kategori</label>
            <select id="kategori" value={form.kategori} onChange={update('kategori')} className={field}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="isi" className="text-sm font-medium">Isi pengaduan</label>
            <textarea
              id="isi"
              required
              minLength={15}
              value={form.isi}
              onChange={update('isi')}
              rows={5}
              placeholder="Jelaskan lokasi dan masalahnya sejelas mungkin..."
              className="w-full resize-y rounded-xl border border-input bg-card px-3.5 py-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
            />
          </div>
          <button type="submit" className="flex h-11 items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <Send className="size-4" aria-hidden="true" /> Kirim via email resmi
          </button>
        </form>

        <div className="flex flex-col gap-3 md:col-span-2">
          <div className="rounded-2xl bg-muted p-5">
            <h2 className="font-semibold">Kondisi darurat?</h2>
            <p className="mt-1 text-sm text-muted-foreground">Hubungi Command Center Surabaya untuk kebakaran, kecelakaan, atau keadaan darurat lainnya.</p>
            <a href="tel:112" className="mt-3 inline-flex items-center gap-2 rounded-full bg-destructive px-4 py-2 text-sm font-medium text-white">
              <Phone className="size-4" aria-hidden="true" /> Telepon 112
            </a>
          </div>
          <div className="rounded-2xl bg-muted p-5">
            <h2 className="font-semibold">Kantor kelurahan</h2>
            <p className="mt-1 text-sm text-muted-foreground">{KELURAHAN.telepon} · {KELURAHAN.jamLayanan}</p>
          </div>
          <button
            type="button"
            onClick={() => onAsk('Bagaimana cara menyampaikan pengaduan warga di Kelurahan Tanjungsari dan Surabaya?')}
            className="flex items-center gap-2 rounded-2xl border border-border bg-card p-5 text-left text-sm font-medium hover:bg-muted"
          >
            <Sparkles className="size-4 text-primary" aria-hidden="true" /> Tanya AI cara melapor yang tepat
          </button>
        </div>
      </div>
    </ViewLayout>
  )
}
