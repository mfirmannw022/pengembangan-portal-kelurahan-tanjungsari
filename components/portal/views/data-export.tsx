'use client'

import { Download, FileJson2, Users, BriefcaseBusiness, FileText } from 'lucide-react'
import type { PortalContent } from '@/lib/db/portal-data'

type ExportRow = Record<string, string | number | boolean | null | undefined>

function csvValue(value: ExportRow[string]) {
  let text = String(value ?? '')
  if (/^[=+@\-\t\r]/.test(text)) text = `'${text}`
  return `"${text.replaceAll('"', '""')}"`
}

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type: `${type};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function downloadCsv(filename: string, rows: ExportRow[]) {
  if (!rows.length) return
  const columns = Object.keys(rows[0])
  const csv = [columns, ...rows.map((row) => columns.map((column) => row[column]))]
    .map((row) => row.map(csvValue).join(','))
    .join('\r\n')
  downloadFile(filename, `\uFEFF${csv}`, 'text/csv')
}

export function DataExport({ portalContent }: { portalContent: PortalContent }) {
  const { lembaga, pegawai, layanan, pengumuman } = portalContent
  const exports = [
    {
      label: 'Data RT & RW',
      description: `${lembaga.filter((row) => row.lembaga !== 'LPMK').length} pengurus RT/RW beserta kontak`,
      icon: Users,
      onClick: () => downloadCsv('data-rt-rw-tanjungsari.csv', lembaga as unknown as ExportRow[]),
    },
    {
      label: 'Data perangkat kelurahan',
      description: `${pegawai.length} data perangkat dan petugas`,
      icon: BriefcaseBusiness,
      onClick: () => downloadCsv('perangkat-kelurahan-tanjungsari.csv', pegawai as unknown as ExportRow[]),
    },
    {
      label: 'Data layanan',
      description: `${layanan.length} jenis layanan dan persyaratannya`,
      icon: FileText,
      onClick: () =>
        downloadCsv(
          'layanan-kelurahan-tanjungsari.csv',
          layanan.map((service) => ({
            id: service.id,
            nama: service.title,
            kategori: service.category,
            persyaratan: service.requirements.join(' | '),
            langkah: service.steps.join(' | '),
            estimasi: service.duration,
            biaya: service.fee,
            sumber: service.sourceUrl ?? '',
          })),
        ),
    },
    {
      label: 'Semua data (JSON)',
      description: 'Satu berkas untuk digunakan kembali di aplikasi lain',
      icon: FileJson2,
      onClick: () =>
        downloadFile(
          'data-kelurahan-tanjungsari.json',
          JSON.stringify(
            {
              namaKelurahan: 'Tanjungsari',
              dieksporPada: new Date().toISOString(),
              rtRw: lembaga,
              perangkatKelurahan: pegawai,
              layanan,
              pengumuman,
            },
            null,
            2,
          ),
          'application/json',
        ),
    },
  ]

  return (
    <section aria-labelledby="ekspor-heading" className="mt-6 rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Download className="size-4" aria-hidden="true" />
        </span>
        <div>
          <h2 id="ekspor-heading" className="text-base font-semibold">
            Unduh data kelurahan
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Unduh data publik dalam format CSV untuk Excel atau JSON untuk integrasi aplikasi.
          </p>
        </div>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {exports.map(({ label, description, icon: Icon, onClick }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            className="flex items-center gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">{label}</span>
              <span className="block text-xs text-muted-foreground">{description}</span>
            </span>
            <Download className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Data RT/RW dan perangkat berisi nomor kontak yang dipublikasikan di portal kelurahan; gunakan secara bertanggung jawab.
      </p>
    </section>
  )
}
