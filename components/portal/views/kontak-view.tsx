import { Clock, Mail, MapPin, Phone, ExternalLink, Sparkles } from 'lucide-react'
import { KELURAHAN } from '@/lib/kelurahan-data'
import { ViewLayout } from './view-layout'

const ITEMS = [
  { icon: MapPin, label: 'Alamat kantor', value: KELURAHAN.alamat, href: KELURAHAN.mapsUrl },
  { icon: Phone, label: 'Telepon', value: KELURAHAN.telepon, href: 'tel:+62317496640' },
  { icon: Mail, label: 'Email', value: KELURAHAN.email, href: `mailto:${KELURAHAN.email}` },
  { icon: Clock, label: 'Jam pelayanan', value: `${KELURAHAN.jamLayanan}. Sabtu, Minggu & libur nasional tutup.` },
]

export function KontakView({ onAsk }: { onAsk: (text: string) => void }) {
  return (
    <ViewLayout title="Kontak & Lokasi" description={`${KELURAHAN.nama}, ${KELURAHAN.kecamatan}, ${KELURAHAN.kota}.`}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {ITEMS.map((item) => {
          const content = (
            <>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <item.icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs text-muted-foreground">{item.label}</span>
                <span className="mt-0.5 block break-words text-sm font-medium leading-relaxed">{item.value}</span>
              </span>
              {item.href && <ExternalLink className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
            </>
          )
          return (
            <li key={item.label}>
              {item.href ? (
                <a
                  href={item.href}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  className="flex h-full items-start gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-muted"
                >
                  {content}
                </a>
              ) : (
                <div className="flex h-full items-start gap-3 rounded-2xl border border-border bg-card p-4">{content}</div>
              )}
            </li>
          )
        })}
      </ul>

      <div className="mt-6 overflow-hidden rounded-2xl border border-border">
        <iframe
          title="Peta lokasi Kantor Kelurahan Tanjungsari"
          src="https://www.google.com/maps?q=Kantor+Kelurahan+Tanjungsari+Sukomanunggal+Surabaya&output=embed"
          className="h-80 w-full"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      <button
        type="button"
        onClick={() => onAsk('Bagaimana rute menuju Kantor Kelurahan Tanjungsari dan apa yang perlu disiapkan sebelum datang?')}
        className="mt-6 flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <Sparkles className="size-4" aria-hidden="true" /> Tanya AI persiapan sebelum datang ke kantor
      </button>
    </ViewLayout>
  )
}
