'use client'

import dynamic from 'next/dynamic'
import { Building2, Home, Mail, Sparkles, UserRound, Users } from 'lucide-react'
import { KELURAHAN, createWilayahData } from '@/lib/kelurahan-data'
import type { PortalContent } from '@/lib/db/portal-data'
import { ViewLayout } from './view-layout'
import { LembagaDirectory } from './lembaga-directory'
import { DataExport } from './data-export'

const WilayahMap = dynamic(() => import('./wilayah-map'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-muted" aria-hidden="true" />,
})

const getStats = (wilayah: ReturnType<typeof createWilayahData>) => [
  { icon: Building2, label: 'Rukun Warga (RW)', value: wilayah.jumlahRW.toString(), note: wilayah.daftarRW.join(' · ') },
  {
    icon: Home,
    label: 'Rukun Tetangga (RT)',
    value: wilayah.jumlahRT.toString(),
    note: `${wilayah.ketuaRTLaki} ketua laki-laki · ${wilayah.ketuaRTPerempuan} perempuan`,
  },
  {
    icon: Users,
    label: 'Jumlah penduduk',
    value: wilayah.jumlahPenduduk.toLocaleString('id-ID'),
    note: `jiwa · data ${wilayah.tahunData}`,
  },
  { icon: Mail, label: 'Kode pos', value: wilayah.kodePos, note: 'Sukomanunggal, Surabaya' },
]

export function WilayahView({ onAsk, portalContent }: { onAsk: (text: string) => void; portalContent: PortalContent }) {
  const wilayah = createWilayahData(portalContent.lembaga, portalContent.pegawai)
  const stats = getStats(wilayah)
  return (
    <ViewLayout
      title="Data & Peta Wilayah"
      description={`Profil administratif ${KELURAHAN.nama}, ${KELURAHAN.kecamatan}, ${KELURAHAN.kota}.`}
    >
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <li key={s.label} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
            <span className="flex size-9 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <s.icon className="size-4" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-xs text-muted-foreground">{s.label}</span>
              <span className="mt-1 block text-3xl font-semibold tracking-tight tabular-nums">{s.value}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{s.note}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <UserRound className="size-4" aria-hidden="true" />
        </span>
        <span>
          <span className="block text-xs text-muted-foreground">Lurah Tanjungsari</span>
          <span className="block text-sm font-medium">{wilayah.lurah}</span>
        </span>
      </div>

      <section aria-labelledby="peta-heading" className="mt-6">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="peta-heading" className="text-base font-semibold">
              Peta batas wilayah
            </h2>
            <p className="text-sm text-muted-foreground">Area hijau adalah wilayah Kelurahan Tanjungsari.</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm border-2 border-[#0b6e4f] bg-[#0b6e4f]/15" aria-hidden="true" /> Batas kelurahan
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-full bg-[#e0592a] ring-2 ring-card" aria-hidden="true" /> Kantor kelurahan
            </span>
          </div>
        </div>
        <div className="isolate h-[26rem] overflow-hidden rounded-2xl border border-border">
          <WilayahMap />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Batas: utara {KELURAHAN.batas.utara.toLowerCase()}, timur {KELURAHAN.batas.timur.toLowerCase()}, selatan{' '}
          {KELURAHAN.batas.selatan}, barat {KELURAHAN.batas.barat}.
        </p>
      </section>

      <LembagaDirectory data={{ ...wilayah, ...portalContent }} />
      <DataExport portalContent={portalContent} />

      <button
        type="button"
        onClick={() => onAsk('Ada berapa RT dan RW di Kelurahan Tanjungsari, dan berapa jumlah penduduknya?')}
        className="mt-6 flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <Sparkles className="size-4" aria-hidden="true" /> Tanya AI tentang data wilayah
      </button>
    </ViewLayout>
  )
}
