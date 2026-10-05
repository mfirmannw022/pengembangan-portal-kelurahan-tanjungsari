import { hasTemplate, renderTemplate } from '@/lib/surat-templates'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!hasTemplate(id)) return new Response('Template tidak ditemukan', { status: 404 })

  const bytes = await renderTemplate(id)
  return new Response(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="contoh-${id}.pdf"`,
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
