'use client'

import { useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { Menu, SquarePen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Sidebar } from './sidebar'
import { ChatView } from './chat-view'
import { LayananView } from './views/layanan-view'
import { PengumumanView } from './views/pengumuman-view'
import { PengaduanView } from './views/pengaduan-view'
import { KontakView } from './views/kontak-view'
import { WilayahView } from './views/wilayah-view'
import type { PortalContent } from '@/lib/db/portal-data'
import type { Language, View } from './types'

export function AppShell({ portalContent }: { portalContent: PortalContent }) {
  const [view, setView] = useState<View>('chat')
  const [language, setLanguage] = useState<Language>('id')
  const [mobileOpen, setMobileOpen] = useState(false)
  const chat = useChat()

  const ask = (text: string) => {
    if (!text.trim() || chat.status === 'streaming' || chat.status === 'submitted') return
    setView('chat')
    setMobileOpen(false)
    chat.sendMessage({ text }, { body: { language } })
  }

  const newChat = () => {
    chat.stop()
    chat.setMessages([])
    setView('chat')
    setMobileOpen(false)
  }

  const navigate = (next: View) => {
    setView(next)
    setMobileOpen(false)
  }

  const recentQuestions = chat.messages
    .filter((m) => m.role === 'user')
    .map((m) => m.parts.map((p) => (p.type === 'text' ? p.text : '')).join(''))
    .filter(Boolean)
    .slice(-6)
    .reverse()

  const sidebar = (
    <Sidebar
      view={view}
      onNavigate={navigate}
      onNewChat={newChat}
      recentQuestions={recentQuestions}
    />
  )

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <aside className="hidden w-72 shrink-0 border-r border-sidebar-border bg-sidebar md:flex">{sidebar}</aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 bg-sidebar p-0" showCloseButton={false}>
          <SheetTitle className="sr-only">Menu navigasi</SheetTitle>
          {sidebar}
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 px-3 md:hidden">
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(true)} aria-label="Buka menu">
            <Menu className="size-5" />
          </Button>
          <span className="text-sm font-semibold">Asisten Tanjungsari</span>
          <Button variant="ghost" size="icon" onClick={newChat} aria-label="Percakapan baru">
            <SquarePen className="size-5" />
          </Button>
        </header>

        <main className="flex min-h-0 flex-1 flex-col">
          {view === 'chat' && <ChatView chat={chat} onAsk={ask} language={language} onLanguageChange={setLanguage} onNavigate={navigate} />}
          {view === 'layanan' && <LayananView onAsk={ask} services={portalContent.layanan} />}
          {view === 'pengumuman' && <PengumumanView onAsk={ask} announcements={portalContent.pengumuman} />}
          {view === 'pengaduan' && <PengaduanView onAsk={ask} />}
          {view === 'kontak' && <KontakView onAsk={ask} />}
          {view === 'wilayah' && <WilayahView onAsk={ask} portalContent={portalContent} />}
        </main>
      </div>
    </div>
  )
}
