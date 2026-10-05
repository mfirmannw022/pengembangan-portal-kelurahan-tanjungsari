import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai'
import { buildKnowledgeBase } from '@/lib/kelurahan-data'

export const maxDuration = 30

const LANGUAGE_HINT: Record<string, string> = {
  id: 'Jawab dalam Bahasa Indonesia yang ramah dan jelas.',
  jv: 'Jawab dalam Bahasa Jawa khas Suroboyoan yang sopan (boleh campur Bahasa Indonesia untuk istilah resmi).',
  en: 'Answer in clear, friendly English.',
}

export async function POST(req: Request) {
  const { messages, language = 'id' }: { messages: UIMessage[]; language?: string } = await req.json()

  const result = streamText({
    model: 'google/gemini-3-flash',
    instructions: `Kamu adalah "Asisten Tanjungsari", asisten virtual resmi Kelurahan Tanjungsari, Kecamatan Sukomanunggal, Kota Surabaya.
Tugasmu membantu warga memahami persyaratan administrasi, alur layanan, jam pelayanan, pengumuman, dan cara pengaduan.

Aturan:
- Utamakan informasi dari BASIS PENGETAHUAN di bawah. Jika tidak tersedia, katakan dengan jujur dan arahkan warga menghubungi kantor kelurahan.
- Jangan mengarang nomor telepon, biaya, atau tautan selain yang ada di basis pengetahuan.
- Gunakan format Markdown: judul tebal, daftar bernomor untuk alur, dan poin untuk syarat.
- Jawaban ringkas, praktis, dan diakhiri saran langkah berikutnya bila relevan.
- Jika pengguna menulis dalam bahasa lain dari preferensi, ikuti bahasa pengguna.
- ${LANGUAGE_HINT[language] ?? LANGUAGE_HINT.id}

BASIS PENGETAHUAN:
${buildKnowledgeBase()}`,
    messages: await convertToModelMessages(messages),
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  })
}
