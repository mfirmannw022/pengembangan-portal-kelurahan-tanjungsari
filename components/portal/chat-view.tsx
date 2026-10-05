'use client'

import { useEffect, useRef } from 'react'
import type { UseChatHelpers } from '@ai-sdk/react'
import type { UIMessage } from 'ai'
import { FileText, Megaphone, MessageCircleWarning, MapPin, RotateCcw } from 'lucide-react'
import { SUGGESTIONS } from '@/lib/kelurahan-data'
import { PromptInput } from './prompt-input'
import { AssistantAvatar, ChatMessage } from './chat-message'
import type { Language, View } from './types'

type ChatViewProps = {
  chat: UseChatHelpers<UIMessage>
  onAsk: (text: string) => void
  language: Language
  onLanguageChange: (language: Language) => void
  onNavigate: (view: View) => void
}

const FEATURES: { view: View; title: string; desc: string; icon: typeof FileText }[] = [
  { view: 'layanan', title: 'Layanan & Syarat', desc: 'Daftar berkas tiap layanan', icon: FileText },
  { view: 'pengumuman', title: 'Pengumuman', desc: 'Info kegiatan terbaru', icon: Megaphone },
  { view: 'pengaduan', title: 'Pengaduan', desc: 'Laporkan masalah lingkungan', icon: MessageCircleWarning },
  { view: 'kontak', title: 'Kontak & Lokasi', desc: 'Alamat dan jam layanan', icon: MapPin },
]

export function ChatView({ chat, onAsk, language, onLanguageChange, onNavigate }: ChatViewProps) {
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
