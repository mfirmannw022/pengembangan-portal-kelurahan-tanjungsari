'use client'

import { useState } from 'react'
import { Phone, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { pad2, type Lembaga, type Pegawai } from '@/lib/kelurahan-data'

type DirectoryData = { lembaga: Lembaga[]; pegawai: Pegawai[]; rtPerRW: { rw: number; jumlahRT: number }[]; sumber: string }

export function LembagaDirectory({ data }: { data: DirectoryData }) {
  const TABS = ['Semua', ...data.rtPerRW.map((r) => r.rw)] as const
  const [rw, setRw] = useState<(typeof TABS)[number]>('Semua')
  const [query, setQuery] = useState('')

  const rows = data.lembaga.filter(
    (l) =>
      (rw === 'Semua' || l.rw === rw) &&
      `${l.ketua} ${l.alamat} rt ${pad2(l.rt)} rw ${pad2(l.rw)}`.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <>
      <section aria-labelledby="perangkat-heading" className="mt-6">
        <h2 id="perangkat-heading" className="mb-3 text-base font-semibold">
          Perangkat kelurahan
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {data.pegawai.map((p) => (
            <li key={p.nama} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{p.nama}</span>
                <span className="block truncate text-xs text-muted-foreground">{p.jabatan}</span>
              </span>
              <a href={`tel:${p.telepon}`} className="flex shrink-0 items-center gap-1 text-xs text-primary hover:underline">
                <Phone className="size-3.5" aria-hidden="true" /> {p.telepon}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="lembaga-heading" className="mt-6">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="lembaga-heading" className="text-base font-semibold">
              Ketua LPMK, RW & RT
            </h2>
            <p className="text-sm text-muted-foreground">
              {data.rtPerRW.map((r) => `RW ${pad2(r.rw)}: ${r.jumlahRT} RT`).join(' · ')}
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <label htmlFor="cari-rt" className="sr-only">Cari ketua RT/RW</label>
            <input
              id="cari-rt"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama atau alamat"
              className="h-9 w-full rounded-full border border-border bg-card pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
            />
          </div>
        </div>

        <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="Filter RW">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={rw === t}
              onClick={() => setRw(t)}
              className={cn(
                'rounded-full px-3 py-1 text-sm transition-colors',
                rw === t ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground/80 hover:bg-accent',
              )}
            >
              {t === 'Semua' ? 'Semua' : `RW ${pad2(t)}`}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">Lembaga</th>
                <th scope="col" className="px-3 py-2 font-medium">Ketua</th>
                <th scope="col" className="px-3 py-2 font-medium">Alamat</th>
                <th scope="col" className="px-3 py-2 font-medium">Telepon</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((l) => (
                <tr key={`${l.lembaga}-${l.rw}-${l.rt}`} className="border-t border-border">
                  <td className="whitespace-nowrap px-3 py-2 font-medium">
                    {l.lembaga === 'LPMK' ? 'LPMK' : l.lembaga === 'RW' ? `RW ${pad2(l.rw)}` : `RT ${pad2(l.rt)} / RW ${pad2(l.rw)}`}
                  </td>
                  <td className="px-3 py-2">{l.ketua}</td>
                  <td className="px-3 py-2 text-muted-foreground">{l.alamat}</td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <a href={`tel:${l.telepon}`} className="text-primary hover:underline">{l.telepon}</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Sumber: {data.sumber}.</p>
      </section>
    </>
  )
}
