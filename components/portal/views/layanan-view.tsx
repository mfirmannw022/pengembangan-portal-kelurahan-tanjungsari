'use client'

import { useState } from 'react'
import { ChevronDown, Search, Sparkles, Clock, Wallet, FileDown, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import { TEMPLATE_TITLES, templateUrl, type Service, type ServiceCategory } from '@/lib/kelurahan-data'
import { ViewLayout } from './view-layout'

const CATEGORIES: ('Semua' | ServiceCategory)[] = ['Semua', 'Kependudukan', 'Surat Keterangan', 'Surat Pernyataan', 'Kesejahteraan', 'Usaha']

export function LayananView({ onAsk, services }: { onAsk: (text: string) => void; services: Service[] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Semua')
  const [openId, setOpenId] = useState<string | null>(services[0]?.id ?? null)

  const filtered = services.filter(
    (s) =>
      (category === 'Semua' || s.category === category) &&
      `${s.title} ${s.summary}`.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <ViewLayout
      title="Layanan & Persyaratan"
      description="Daftar berkas dan alur pengurusan administrasi di Kelurahan Tanjungsari. Seluruh layanan tidak dipungut biaya."
    >
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <label htmlFor="cari-layanan" className="sr-only">Cari layanan</label>
        <input
          id="cari-layanan"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari layanan, mis. KTP, domisili..."
          className="h-11 w-full rounded-full border border-border bg-card pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-ring/40"
        />
      </div>

      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Kategori layanan">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={category === c}
            onClick={() => setCategory(c)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-sm transition-colors',
              category === c ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground/80 hover:bg-accent',
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-3">
        {filtered.map((s) => {
          const open = openId === s.id
          return (
            <li key={s.id} className="overflow-hidden rounded-2xl border border-border bg-card">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : s.id)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-4 p-4 text-left"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-brand-teal">{s.category}</p>
                  <p className="mt-0.5 font-medium">{s.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{s.summary}</p>
                </div>
                <ChevronDown className={cn('size-5 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} aria-hidden="true" />
              </button>
              {open && (
                <div className="grid gap-6 border-t border-border p-4 md:grid-cols-2">
                  <div>
                    <h3 className="mb-2 text-sm font-semibold">Persyaratan</h3>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/85">
                      {s.requirements.map((r) => <li key={r}>{r}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h3 className="mb-2 text-sm font-semibold">Alur pengurusan</h3>
                    <ol className="list-decimal space-y-1 pl-5 text-sm text-foreground/85">
                      {s.steps.map((r) => <li key={r}>{r}</li>)}
                    </ol>
                  </div>
                  {(s.templates?.length || s.sourceUrl) && (
                    <div className="md:col-span-2">
                      <h3 className="mb-2 text-sm font-semibold">Contoh berkas</h3>
                      <div className="flex flex-wrap gap-2">
                        {s.templates?.map((t) => (
                          <a
                            key={t}
                            href={templateUrl(t)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-accent"
                          >
                            <FileDown className="size-4 text-brand-teal" aria-hidden="true" /> {TEMPLATE_TITLES[t]} (PDF)
                          </a>
                        ))}
                        {s.sourceUrl && (
                          <a
                            href={s.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground underline-offset-4 hover:underline"
                          >
                            <ExternalLink className="size-4" aria-hidden="true" /> Ajukan di SSW Alfa
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-3 md:col-span-2">
                    <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Clock className="size-4" aria-hidden="true" /> {s.duration}
                    </span>
                    <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Wallet className="size-4" aria-hidden="true" /> {s.fee}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAsk(s.prompt)}
                      className="ml-auto flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-sm font-medium text-accent-foreground hover:bg-accent/70"
                    >
                      <Sparkles className="size-4" aria-hidden="true" /> Tanya Asisten AI
                    </button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
        {filtered.length === 0 && (
          <li className="rounded-2xl bg-muted p-6 text-center text-sm text-muted-foreground">
            Layanan tidak ditemukan.{' '}
            <button type="button" className="font-medium text-primary underline" onClick={() => onAsk(query)}>
              Tanyakan ke Asisten AI
            </button>
          </li>
        )}
      </ul>
    </ViewLayout>
  )
}
