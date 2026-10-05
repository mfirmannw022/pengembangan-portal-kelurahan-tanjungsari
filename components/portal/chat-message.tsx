import ReactMarkdown, { type Components } from 'react-markdown'
import type { UIMessage } from 'ai'
import { Sparkles } from 'lucide-react'

const markdown: Components = {
  p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="mb-3 list-decimal space-y-1 pl-5 last:mb-0">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  h1: ({ children }) => <h3 className="mb-2 mt-4 text-base font-semibold first:mt-0">{children}</h3>,
  h2: ({ children }) => <h3 className="mb-2 mt-4 text-base font-semibold first:mt-0">{children}</h3>,
  h3: ({ children }) => <h4 className="mb-2 mt-3 font-semibold first:mt-0">{children}</h4>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer" className="font-medium text-primary underline underline-offset-2">
      {children}
    </a>
  ),
  code: ({ children }) => <code className="rounded bg-muted px-1 py-0.5 text-[0.9em]">{children}</code>,
}

export function AssistantAvatar({ pulsing }: { pulsing?: boolean }) {
  return (
    <div
      className={`flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-brand-teal text-primary-foreground ${pulsing ? 'animate-pulse' : ''}`}
      aria-hidden="true"
    >
      <Sparkles className="size-4" />
    </div>
  )
}

export function ChatMessage({ message }: { message: UIMessage }) {
  const text = message.parts.map((p) => (p.type === 'text' ? p.text : '')).join('')

  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-br-lg bg-secondary px-4 py-2.5 text-[15px] leading-relaxed text-secondary-foreground">
          {text}
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-3">
      <AssistantAvatar />
      <div className="min-w-0 flex-1 pt-1 text-[15px] leading-relaxed text-foreground/90">
        <ReactMarkdown components={markdown}>{text}</ReactMarkdown>
      </div>
    </div>
  )
}
