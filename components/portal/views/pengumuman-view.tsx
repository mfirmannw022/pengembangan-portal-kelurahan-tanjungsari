import { CalendarDays } from 'lucide-react'
import type { Announcement } from '@/lib/kelurahan-data'
import { ViewLayout } from './view-layout'

const dateFormat = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export function PengumumanView({ onAsk, announcements }: { onAsk: (text: string) => void; announcements: Announcement[] }) {
  const sorted = [...announcements].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <ViewLayout title="Pengumuman" description="Informasi kegiatan, layanan, dan imbauan terbaru untuk warga Kelurahan Tanjungsari.">
      <ul className="grid gap-3 md:grid-cols-2">
        {sorted.map((a) => (
          <li key={a.id}>
            <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">{a.tag}</span>
                <time dateTime={a.date} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  {dateFormat.format(new Date(a.date))}
                </time>
              </div>
              <h2 className="mt-3 font-semibold leading-snug">{a.title}</h2>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">{a.body}</p>
              <button
                type="button"
                onClick={() => onAsk(`Jelaskan lebih lanjut pengumuman "${a.title}"`)}
                className="mt-4 self-start text-sm font-medium text-primary hover:underline"
              >
                Tanya detail ke AI
              </button>
            </article>
          </li>
        ))}
      </ul>
    </ViewLayout>
  )
}
