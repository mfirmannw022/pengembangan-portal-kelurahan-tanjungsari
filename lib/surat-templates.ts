import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { KELURAHAN, TEMPLATE_TITLES } from './kelurahan-data'

type Block =
  | { type: 'p'; text: string }
  | { type: 'fields'; items: string[] }
  | { type: 'list'; items: string[] }

type Signer = { label: string; name: string; meterai?: boolean }

type Template = {
  kop?: 'rt' | 'none'
  blocks: Block[]
  signers: Signer[]
}

const BIODATA = ['Nama lengkap', 'NIK', 'Tempat / tanggal lahir', 'Jenis kelamin', 'Agama', 'Pekerjaan', 'Alamat']
const STATEMENT_CLOSE =
  'Demikian surat pernyataan ini saya buat dengan sebenar-benarnya dalam keadaan sadar dan tanpa paksaan dari pihak mana pun. Apabila di kemudian hari pernyataan ini tidak benar, saya bersedia dituntut sesuai ketentuan hukum yang berlaku.'
const PEMOHON: Signer = { label: 'Yang membuat pernyataan,', name: '( ............................................ )', meterai: true }
const SAKSI_RT: Signer = { label: 'Mengetahui,\nKetua RT ..... / RW .....', name: '( ............................................ )' }

const TEMPLATES: Record<string, Template> = {
  'pengantar-rt': {
    kop: 'rt',
    blocks: [
      { type: 'p', text: 'Yang bertanda tangan di bawah ini Ketua RT ..... / RW ..... Kelurahan Tanjungsari, Kecamatan Sukomanunggal, Kota Surabaya, menerangkan bahwa:' },
      { type: 'fields', items: [...BIODATA, 'Nomor KK'] },
      { type: 'p', text: 'Orang tersebut benar warga kami yang berdomisili di alamat di atas dan berkelakuan baik. Surat pengantar ini diberikan untuk keperluan:' },
      { type: 'fields', items: ['Keperluan'] },
      { type: 'p', text: 'Demikian surat pengantar ini dibuat untuk dapat dipergunakan sebagaimana mestinya.' },
    ],
    signers: [
      { label: 'Ketua RW .....', name: '( ............................................ )' },
      { label: 'Ketua RT .....', name: '( ............................................ )' },
    ],
  },
  'pernyataan-belum-menikah': {
    blocks: [
      { type: 'p', text: 'Yang bertanda tangan di bawah ini:' },
      { type: 'fields', items: BIODATA },
      { type: 'p', text: 'Dengan ini menyatakan dengan sesungguhnya bahwa saya sampai dengan saat ini BELUM PERNAH MENIKAH, baik secara agama maupun secara hukum negara. Surat pernyataan ini saya gunakan untuk keperluan:' },
      { type: 'fields', items: ['Keperluan'] },
      { type: 'p', text: STATEMENT_CLOSE },
    ],
    signers: [SAKSI_RT, PEMOHON],
  },
  'pernyataan-belum-menikah-lagi': {
    blocks: [
      { type: 'p', text: 'Yang bertanda tangan di bawah ini:' },
      { type: 'fields', items: BIODATA },
      { type: 'p', text: 'Dengan ini menyatakan dengan sesungguhnya bahwa saya berstatus JANDA / DUDA *) sejak tanggal ................... berdasarkan Akta Cerai / Akta Kematian *) Nomor ......................., dan sampai dengan saat ini BELUM MENIKAH LAGI.' },
      { type: 'fields', items: ['Keperluan'] },
      { type: 'p', text: STATEMENT_CLOSE },
      { type: 'p', text: '*) Coret yang tidak perlu.' },
    ],
    signers: [SAKSI_RT, PEMOHON],
  },
  'pernyataan-tidak-memiliki-rumah': {
    blocks: [
      { type: 'p', text: 'Yang bertanda tangan di bawah ini:' },
      { type: 'fields', items: [...BIODATA, 'Nomor KK'] },
      { type: 'p', text: 'Dengan ini menyatakan dengan sesungguhnya bahwa saya beserta anggota keluarga dalam satu Kartu Keluarga TIDAK / BELUM *) MEMILIKI RUMAH atas nama sendiri maupun pasangan di wilayah Kota Surabaya.' },
      { type: 'fields', items: ['Status tempat tinggal saat ini (kontrak / menumpang / lainnya)', 'Keperluan'] },
      { type: 'p', text: STATEMENT_CLOSE },
      { type: 'p', text: '*) Coret yang tidak perlu.' },
    ],
    signers: [SAKSI_RT, PEMOHON],
  },
  'pernyataan-penghasilan': {
    blocks: [
      { type: 'p', text: 'Yang bertanda tangan di bawah ini:' },
      { type: 'fields', items: BIODATA },
      { type: 'p', text: 'Dengan ini menyatakan dengan sesungguhnya bahwa saya bekerja di sektor non formal dengan keterangan sebagai berikut:' },
      { type: 'fields', items: ['Jenis pekerjaan / usaha', 'Lokasi bekerja / usaha', 'Penghasilan rata-rata per bulan (Rp)', 'Jumlah tanggungan keluarga', 'Keperluan'] },
      { type: 'p', text: STATEMENT_CLOSE },
    ],
    signers: [SAKSI_RT, PEMOHON],
  },
  'pernyataan-tidak-mampu': {
    blocks: [
      { type: 'p', text: 'Yang bertanda tangan di bawah ini:' },
      { type: 'fields', items: [...BIODATA, 'Nomor KK'] },
      { type: 'p', text: 'Dengan ini menyatakan dengan sesungguhnya bahwa keluarga saya termasuk keluarga TIDAK MAMPU secara ekonomi. Surat pernyataan ini saya buat sebagai syarat pengajuan Surat Keterangan Tidak Mampu (SKTM) untuk keperluan:' },
      { type: 'fields', items: ['Keperluan (sekolah / rumah sakit / bantuan sosial)', 'Nama yang dibiayai / siswa / pasien'] },
      { type: 'p', text: STATEMENT_CLOSE },
    ],
    signers: [SAKSI_RT, PEMOHON],
  },
  'pernyataan-ahli-waris': {
    blocks: [
      { type: 'p', text: 'Kami yang bertanda tangan di bawah ini adalah ahli waris yang sah dari almarhum / almarhumah:' },
      { type: 'fields', items: ['Nama pewaris', 'NIK pewaris', 'Tanggal meninggal', 'Nomor Akta Kematian', 'Alamat terakhir'] },
      { type: 'p', text: 'Adapun ahli waris yang sah adalah sebagai berikut:' },
      { type: 'list', items: ['Nama ........................ NIK ........................ Hubungan ..............', 'Nama ........................ NIK ........................ Hubungan ..............', 'Nama ........................ NIK ........................ Hubungan ..............', 'Nama ........................ NIK ........................ Hubungan ..............'] },
      { type: 'p', text: 'Demikian surat pernyataan ini kami buat dengan sebenar-benarnya disaksikan oleh 2 (dua) orang saksi, dan apabila di kemudian hari terdapat ahli waris lain atau keterangan ini tidak benar, kami bersedia bertanggung jawab sesuai hukum yang berlaku.' },
    ],
    signers: [
      { label: 'Saksi I / Saksi II', name: '( ............... )  ( ............... )' },
      { label: 'Para Ahli Waris,', name: '( ............................................ )', meterai: true },
    ],
  },
  'permohonan-domisili': {
    blocks: [
      { type: 'p', text: 'Kepada Yth. Lurah Tanjungsari, Kecamatan Sukomanunggal, Kota Surabaya. Yang bertanda tangan di bawah ini selaku penanggung jawab lembaga / usaha:' },
      { type: 'fields', items: ['Nama penanggung jawab', 'NIK', 'Jabatan', 'Alamat rumah', 'No. telepon'] },
      { type: 'p', text: 'Mengajukan permohonan penerbitan Surat Keterangan Domisili Lembaga / Usaha dengan data sebagai berikut:' },
      { type: 'fields', items: ['Nama lembaga / usaha', 'Bentuk (berbadan hukum / non-berbadan hukum)', 'Bidang kegiatan', 'Alamat lembaga / usaha', 'Status tempat (milik / sewa / kontrak)'] },
      { type: 'p', text: 'Sebagai bahan pertimbangan kami lampirkan: AD/ART atau Akta Pendirian, KK & fotokopi KTP penanggung jawab, foto lokasi, serta dokumen legal penggunaan alamat (perjanjian sewa / kontrak).' },
    ],
    signers: [
      { label: '', name: '' },
      { label: 'Pemohon,', name: '( ............................................ )', meterai: true },
    ],
  },
  'kuasa-pensiun': {
    blocks: [
      { type: 'p', text: 'Yang bertanda tangan di bawah ini (PEMBERI KUASA):' },
      { type: 'fields', items: ['Nama penerima pensiun', 'NIK', 'Nomor pensiun (NOTAS)', 'Alamat'] },
      { type: 'p', text: 'Dengan ini memberikan kuasa khusus kepada (PENERIMA KUASA):' },
      { type: 'fields', items: ['Nama', 'NIK', 'Hubungan keluarga', 'Alamat'] },
      { type: 'p', text: 'Untuk mengambil / menerima pembayaran uang pensiun saya bulan ................. tahun ......... karena saya berhalangan (sakit / usia lanjut / lainnya: ................). Surat kuasa ini berlaku untuk keperluan tersebut di atas saja.' },
    ],
    signers: [
      { label: 'Penerima Kuasa,', name: '( ............................................ )' },
      { label: 'Pemberi Kuasa,', name: '( ............................................ )', meterai: true },
    ],
  },
}

export const hasTemplate = (id: string) => id in TEMPLATES

const A4: [number, number] = [595.28, 841.89]
const M = 64

function wrap(text: string, font: PDFFont, size: number, width: number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (font.widthOfTextAtSize(next, size) > width && line) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

export async function renderTemplate(id: string) {
  const tpl = TEMPLATES[id]
  const title = TEMPLATE_TITLES[id] ?? 'Surat'
  const doc = await PDFDocument.create()
  doc.setTitle(`Contoh ${title} - ${KELURAHAN.nama}`)
  doc.setAuthor(KELURAHAN.nama)
  const page: PDFPage = doc.addPage(A4)
  const font = await doc.embedFont(StandardFonts.TimesRoman)
  const bold = await doc.embedFont(StandardFonts.TimesRomanBold)
  const ink = rgb(0.1, 0.1, 0.12)
  const width = A4[0] - M * 2
  let y = A4[1] - M

  const center = (text: string, f: PDFFont, size: number) => {
    page.drawText(text, { x: (A4[0] - f.widthOfTextAtSize(text, size)) / 2, y, size, font: f, color: ink })
    y -= size + 6
  }

  if (tpl.kop === 'rt') {
    center('RUKUN TETANGGA ..... / RUKUN WARGA .....', bold, 13)
    center('KELURAHAN TANJUNGSARI  -  KECAMATAN SUKOMANUNGGAL', bold, 11)
    center('KOTA SURABAYA', bold, 11)
    y += 2
    page.drawLine({ start: { x: M, y }, end: { x: A4[0] - M, y }, thickness: 1.5, color: ink })
    y -= 26
  }

  center(title.toUpperCase(), bold, 13)
  const tw = bold.widthOfTextAtSize(title.toUpperCase(), 13)
  page.drawLine({ start: { x: (A4[0] - tw) / 2, y: y + 16 }, end: { x: (A4[0] + tw) / 2, y: y + 16 }, thickness: 0.8, color: ink })
  center('Nomor : ........ / ........ / ........', font, 11)
  y -= 10

  const size = 11.5
  const lh = 17
  for (const b of tpl.blocks) {
    if (b.type === 'p') {
      for (const l of wrap(b.text, font, size, width)) {
        page.drawText(l, { x: M, y, size, font, color: ink })
        y -= lh
      }
      y -= 6
    } else if (b.type === 'fields') {
      for (const f of b.items) {
        const labelLines = wrap(f, font, size, 170)
        labelLines.forEach((l, i) => {
          page.drawText(l, { x: M + 16, y: y - i * lh, size, font, color: ink })
        })
        page.drawText(': ' + '.'.repeat(62), { x: M + 196, y, size, font, color: ink })
        y -= lh * labelLines.length
      }
      y -= 6
    } else {
      b.items.forEach((item, i) => {
        page.drawText(`${i + 1}.  ${item}`, { x: M + 16, y, size: size - 0.5, font, color: ink })
        y -= lh + 2
      })
      y -= 6
    }
  }

  y -= 6
  const dateText = 'Surabaya, ...................... 20.....'
  page.drawText(dateText, { x: A4[0] - M - 210, y, size, font, color: ink })
  y -= lh + 2

  const colX = [M, A4[0] - M - 210]
  tpl.signers.forEach((s, i) => {
    let sy = y
    for (const l of s.label.split('\n')) {
      page.drawText(l, { x: colX[i], y: sy, size, font, color: ink })
      sy -= lh
    }
    if (s.meterai) {
      page.drawRectangle({ x: colX[i] + 6, y: sy - 46, width: 70, height: 42, borderColor: rgb(0.55, 0.55, 0.6), borderWidth: 0.8, borderDashArray: [3, 2] })
      page.drawText('Meterai', { x: colX[i] + 22, y: sy - 22, size: 9, font, color: rgb(0.45, 0.45, 0.5) })
      page.drawText('Rp10.000', { x: colX[i] + 20, y: sy - 34, size: 9, font, color: rgb(0.45, 0.45, 0.5) })
    }
    if (s.name) page.drawText(s.name, { x: colX[i], y: sy - 72, size, font: bold, color: ink })
  })

  page.drawText(`Contoh template dari Portal ${KELURAHAN.nama}. Isi sesuai data asli; format resmi dapat menyesuaikan ketentuan kelurahan.`, {
    x: M,
    y: 36,
    size: 8,
    font,
    color: rgb(0.45, 0.45, 0.5),
  })

  return doc.save()
}
