import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateId,
  streamText,
  type UIMessage,
  type UIMessageStreamWriter,
} from 'ai'
import { buildKnowledgeBase } from '@/lib/kelurahan-data'
import { getPortalContent } from '@/lib/db/portal-data'
import { localAnswer } from '@/lib/local-answer'

export const maxDuration = 30

type Lang = 'id' | 'jv' | 'en'

const LANGUAGE_HINT: Record<Lang, string> = {
  id: 'Jawab dalam Bahasa Indonesia yang ramah dan jelas.',
  jv: 'Jawab dalam Bahasa Jawa khas Suroboyoan yang sopan (boleh campur Bahasa Indonesia untuk istilah resmi).',
  en: 'Answer in clear, friendly English.',
}

function lastUserText(messages: UIMessage[]) {
  const last = [...messages].reverse().find((m) => m.role === 'user')
  return last?.parts.map((p) => (p.type === 'text' ? p.text : '')).join(' ') ?? ''
}

async function writeLocal(writer: UIMessageStreamWriter, text: string) {
  const id = generateId()
  writer.write({ type: 'text-start', id })
  for (const chunk of text.match(/[\s\S]{1,40}/g) ?? []) {
    writer.write({ type: 'text-delta', id, delta: chunk })
    await new Promise((r) => setTimeout(r, 12))
  }
  writer.write({ type: 'text-end', id })
}

export async function POST(req: Request) {
  const { messages, language = 'id' }: { messages: UIMessage[]; language?: Lang } = await req.json()
  const lang: Lang = language in LANGUAGE_HINT ? language : 'id'
  const portalContent = await getPortalContent()

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      let emitted = false
      let textId: string | null = null

      try {
        const result = streamText({
          model: 'google/gemini-3-flash',
          instructions: `Kamu adalah "Asisten Tanjungsari", asisten virtual resmi Kelurahan Tanjungsari, Kecamatan Sukomanunggal, Kota Surabaya.
Tugasmu membantu warga memahami persyaratan administrasi, alur layanan, jam pelayanan, data wilayah (RT/RW, penduduk), pengumuman, dan cara pengaduan.

Aturan:
- Utamakan informasi dari BASIS PENGETAHUAN di bawah. Jika tidak tersedia, katakan dengan jujur dan arahkan warga menghubungi kantor kelurahan.
- Jangan mengarang nomor telepon, biaya, angka statistik, atau tautan selain yang ada di basis pengetahuan.
- Gunakan format Markdown: judul tebal, daftar bernomor untuk alur, dan poin untuk syarat.
- Jawaban ringkas, praktis, dan diakhiri saran langkah berikutnya bila relevan.
- Jika pengguna menulis dalam bahasa lain dari preferensi, ikuti bahasa pengguna.
- ${LANGUAGE_HINT[lang]}

BASIS PENGETAHUAN:
${buildKnowledgeBase(portalContent)}`,
          messages: await convertToModelMessages(messages),
          maxRetries: 0,
        })

        for await (const part of result.stream) {
          if (part.type === 'error') throw part.error
          if (part.type === 'text-delta' && part.text) {
            if (!textId) {
              textId = generateId()
              writer.write({ type: 'text-start', id: textId })
            }
            writer.write({ type: 'text-delta', id: textId, delta: part.text })
            emitted = true
          }
        }
        if (textId) writer.write({ type: 'text-end', id: textId })
        if (emitted) return
      } catch (error) {
        console.error('[chat] AI Gateway unavailable, using local knowledge base:', (error as Error)?.message)
        if (textId) {
          writer.write({ type: 'text-end', id: textId })
          if (emitted) return
        }
      }

      await writeLocal(writer, localAnswer(lastUserText(messages), lang, portalContent))
    },
  })

  return createUIMessageStreamResponse({ stream })
}
