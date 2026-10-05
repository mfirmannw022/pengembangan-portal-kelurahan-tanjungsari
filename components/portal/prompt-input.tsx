'use client'

import { useState, type KeyboardEvent } from 'react'
import { ArrowUp, Square, Languages } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LANGUAGES, type Language } from './types'

type PromptInputProps = {
  onSubmit: (text: string) => void
  onStop: () => void
  busy: boolean
  language: Language
  onLanguageChange: (language: Language) => void
  autoFocus?: boolean
}

export function PromptInput({ onSubmit, onStop, busy, language, onLanguageChange, autoFocus }: PromptInputProps) {
  const [value, setValue] = useState('')

  const submit = () => {
    const text = value.trim()
    if (!text || busy) return
    onSubmit(text)
    setValue('')
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return
      e.preventDefault()
      submit()
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="rounded-3xl border border-border bg-card p-2 shadow-[0_4px_24px_-8px_oklch(0.45_0.16_258/0.18)] transition-shadow focus-within:shadow-[0_6px_32px_-8px_oklch(0.45_0.16_258/0.3)]"
    >
      <label htmlFor="prompt" className="sr-only">
        Tulis pertanyaan Anda
      </label>
      <textarea
        id="prompt"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={1}
        autoFocus={autoFocus}
        placeholder="Tanya syarat KTP, KK, surat pindah, SKTM..."
        className="field-sizing-content max-h-48 min-h-12 w-full resize-none bg-transparent px-3 pt-2.5 text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground"
      />
      <div className="flex items-center justify-between gap-2 px-1 pt-1">
        <div role="radiogroup" aria-label="Bahasa jawaban" className="flex items-center gap-1">
          <Languages className="mx-1.5 size-4 text-muted-foreground" aria-hidden="true" />
          {LANGUAGES.map((lang) => (
            <button
              key={lang.value}
              type="button"
              role="radio"
              aria-checked={language === lang.value}
              onClick={() => onLanguageChange(lang.value)}
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                language === lang.value
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-muted',
              )}
            >
              {lang.label}
            </button>
          ))}
        </div>
        {busy ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Hentikan jawaban"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background"
          >
            <Square className="size-3.5 fill-current" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim()}
            aria-label="Kirim pertanyaan"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-30"
          >
            <ArrowUp className="size-4.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  )
}
