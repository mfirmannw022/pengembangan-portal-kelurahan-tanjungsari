'use client'

import { useEffect, useRef } from 'react'
import type { UseChatHelpers } from '@ai-sdk/react'
import type { UIMessage } from 'ai'
import { CalendarDays, FileText, Map, MessageCircleWarning, MapPin, RotateCcw } from 'lucide-react'
import { SUGGESTIONS, type Announcement } from '@/lib/kelurahan-data'
import { PromptInput } from './prompt-input'
import { AssistantAvatar, ChatMessage } from './chat-message'
import type { Language, View } from './types'

type ChatViewProps = {
  chat: UseChatHelpers<UIMessage>
  onAsk: (text: string) => void
  language: Language
  onLanguageChange: (language: Language) => void
  onNavigate: (view: View) => void
  announcements: Announcement[]
}

const FEATURES: { view: View; title: string; desc: string; icon: typeof FileText }[] = [
  { view: 'layanan', title: 'Layanan & Syarat', desc: 'Daftar berkas tiap layanan', icon: FileText },
  { view: 'wilayah', title: 'Peta & Data RT/RW', desc: '4 RW · 47 RT · peta wilayah', icon: Map },
  { view: 'pengaduan', title: 'Pengaduan', desc: 'Laporkan masalah lingkungan', icon: MessageCircleWarning },
  { view: 'kontak', title: 'Kontak & Lokasi', desc: 'Alamat dan jam layanan', icon: MapPin },
]

export function ChatView({ chat, onAsk, language, onLanguageChange, onNavigate, announcements }: ChatViewProps) {
  const { messages, status, stop, error, regenerate } = chat
  const busy = status === 'submitted' || status === 'streaming'
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, status])

  const input = (
    <PromptInput
      onSubmit={onAsk}
      onStop={stop}
      busy={busy}
      language={language}
      onLanguageChange={onLanguageChange}
      autoFocus
    />
  )

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col overflow-y-auto">
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-10">
          <div className="mb-8">
            <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
              <span className="text-gradient-brand">Halo, Warga Tanjungsari</span>
            </h1>
            <p className="mt-2 text-balance text-2xl font-medium text-muted-foreground md:text-3xl">
              Ada yang bisa saya bantu hari ini?
            </p>
          </div>

          {input}

          <div className="mt-4 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => onAsk(s.prompt)}
                className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm text-foreground/80 transition-colors hover:bg-muted"
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
            {FEATURES.map((f) => (
              <button
                key={f.view}
                type="button"
                onClick={() => onNavigate(f.view)}
                className="group flex min-h-36 flex-col items-start justify-between gap-6 rounded-2xl bg-muted p-4 text-left transition-colors hover:bg-accent"
              >
                <span className="text-sm font-medium leading-snug">
                  {f.title}
                  <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{f.desc}</span>
                </span>
                <span className="flex size-8 items-center justify-center rounded-full bg-card text-primary">
                  <f.icon className="size-4" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>

          <section aria-labelledby="kegiatan-terbaru" className="mt-8 rounded-2xl border border-border bg-card p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 id="kegiatan-terbaru" className="font-semibold">Info & kegiatan terbaru</h2>
                <p className="text-sm text-muted-foreground">Pembaruan resmi dari Kelurahan Tanjungsari</p>
              </div>
              <button type="button" onClick={() => onNavigate('pengumuman')} className="shrink-0 text-sm font-medium text-primary hover:underline">Semua info</button>
            </div>
            <ul className="divide-y divide-border">
              {[...announcements].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map((item) => (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <article>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">{item.tag}</span>
                      <time dateTime={item.date} className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <CalendarDays className="size-3" aria-hidden="true" />
                        {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(item.date))}
                      </time>
                    </div>
                    <h3 className="mt-1.5 text-sm font-medium">{item.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.body}</p>
                  </article>
                </li>
              ))}
              {announcements.length === 0 && <li className="py-3 text-sm text-muted-foreground">Belum ada pengumuman terbaru.</li>}
            </ul>
          </section>
        </div>
        <Disclaimer />
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto" aria-live="polite">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6">
          {messages.map((m) => (
            <ChatMessage key={m.id} message={m} />
          ))}
          {status === 'submitted' && (
            <div className="flex items-center gap-3">
              <AssistantAvatar pulsing />
              <span className="text-sm text-muted-foreground">Sedang mencari jawaban...</span>
            </div>
          )}
          {error && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm">
              <span>Maaf, terjadi gangguan saat memproses pertanyaan.</span>
              <button
                type="button"
                onClick={() => regenerate()}
                className="flex items-center gap-1.5 font-medium text-destructive"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" /> Coba lagi
              </button>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>
      <div className="mx-auto w-full max-w-3xl px-4 pb-2">{input}</div>
      <Disclaimer />
    </div>
  )
}

function Disclaimer() {
  return (
    <p className="px-4 pb-3 text-center text-xs text-muted-foreground">
      Asisten AI dapat keliru. Pastikan kembali persyaratan di loket Kelurahan Tanjungsari.
    </p>
  )
}
