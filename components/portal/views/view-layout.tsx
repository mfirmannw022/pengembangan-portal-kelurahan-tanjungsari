import type { ReactNode } from 'react'

export function ViewLayout({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-4xl px-4 py-8 md:py-12">
        <header className="mb-8">
          <h1 className="text-balance text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-pretty text-muted-foreground">{description}</p>
        </header>
        {children}
      </div>
    </div>
  )
}
