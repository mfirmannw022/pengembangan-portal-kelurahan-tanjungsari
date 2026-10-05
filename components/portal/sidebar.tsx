'use client'

import { FileText, Landmark, Map, Megaphone, MessageCircleWarning, MapPin, MessageSquare, Plus, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { KELURAHAN } from '@/lib/kelurahan-data'
import type { View } from './types'

const NAV: { view: View; label: string; icon: typeof MessageSquare }[] = [
  { view: 'chat', label: 'Asisten AI', icon: MessageSquare },
  { view: 'layanan', label: 'Layanan & Syarat', icon: FileText },
  { view: 'wilayah', label: 'Data & Peta Wilayah', icon: Map },
  { view: 'pengumuman', label: 'Pengumuman', icon: Megaphone },
  { view: 'pengaduan', label: 'Pengaduan Warga', icon: MessageCircleWarning },
  { view: 'kontak', label: 'Kontak & Lokasi', icon: MapPin },
]

type SidebarProps = {
  view: View
  onNavigate: (view: View) => void
  onNewChat: () => void
  recentQuestions: string[]
}

export function Sidebar({ view, onNavigate, onNewChat, recentQuestions }: SidebarProps) {
  return (
    <div className="flex h-full w-full flex-col text-sidebar-foreground">
      <div className="flex items-center gap-3 px-4 pt-5 pb-4">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Landmark className="size-4.5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight">{KELURAHAN.nama}</p>
          <p className="truncate text-xs text-muted-foreground">Sukomanunggal · Surabaya</p>
        </div>
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={onNewChat}
          className="flex w-full items-center gap-2 rounded-full border border-sidebar-border bg-card px-4 py-2.5 text-sm font-medium shadow-xs transition-colors hover:bg-sidebar-accent"
        >
          <Plus className="size-4" aria-hidden="true" />
          Percakapan baru
        </button>
      </div>

      <nav aria-label="Fitur kelurahan" className="mt-5 px-3">
        <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">Fitur</p>
        <ul className="flex flex-col gap-0.5">
          {NAV.map((item) => {
            const active = view === item.view
            return (
              <li key={item.view}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.view)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-full px-3 py-2 text-sm transition-colors',
                    active
                      ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                      : 'hover:bg-sidebar-accent/60',
                  )}
                >
                  <item.icon className="size-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-6 min-h-0 flex-1 overflow-y-auto px-3">
        <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">Pertanyaan terakhir</p>
        {recentQuestions.length === 0 ? (
          <p className="px-3 text-xs leading-relaxed text-muted-foreground">
            Belum ada percakapan. Mulai bertanya di layar utama.
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {recentQuestions.map((q, i) => (
              <li key={`${i}-${q}`}>
                <button
                  type="button"
                  onClick={() => onNavigate('chat')}
                  className="w-full truncate rounded-full px-3 py-2 text-left text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent/60"
                >
                  {q}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="m-3 rounded-2xl border border-sidebar-border bg-card p-3">
        <div className="flex items-center gap-2 text-xs font-medium">
          <Clock className="size-3.5 text-brand-teal" aria-hidden="true" />
          Jam pelayanan
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{KELURAHAN.jamLayanan}</p>
      </div>
    </div>
  )
}
