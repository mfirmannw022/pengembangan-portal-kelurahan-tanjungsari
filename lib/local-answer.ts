import {
  createWilayahData,
  KELURAHAN,
  TEMPLATE_TITLES,
  pad2,
  templateUrl,
  type Service,
} from './kelurahan-data'
import type { PortalContent } from './db/portal-data'

type Lang = 'id' | 'jv' | 'en'

const SERVICE_KEYWORDS: Record<string, string[]> = {
  ktp: ['ktp', 'e-ktp', 'ktp-el', 'kartu tanda penduduk', 'identity card', 'id card'],
  kk: ['kk', 'kartu keluarga', 'pecah kk', 'family card'],
  'akta-lahir': ['akta kelahiran', 'akte kelahiran', 'kelahiran', 'lahir', 'birth'],
  pindah: ['pindah', 'pindahan', 'skpwni', 'skdwni', 'move', 'relocat'],
  'pengantar-nikah': ['pengantar nikah', 'mau nikah', 'daftar nikah', 'kua'],
  skaw: ['ahli waris', 'skaw', 'warisan', 'waris'],
  'domisili-lembaga': ['domisili', 'lembaga', 'yayasan', 'tempat usaha', 'sku', 'usaha', 'umkm'],
  'belum-menikah-lagi': ['menikah lagi', 'janda', 'duda'],
  'belum-menikah': ['belum menikah', 'belum pernah menikah', 'lajang', 'single'],
  'tidak-memiliki-rumah': ['rumah', 'rusun', 'rusunawa', 'kpr'],
  penghasilan: ['penghasilan', 'non formal', 'pendapatan', 'gaji', 'income'],
  'kuasa-pensiun': ['pensiun', 'kuasa'],
  'bpkb-hilang': ['bpkb'],
  sktm: ['sktm', 'tidak mampu', 'miskin', 'beasiswa', 'keringanan', 'low income'],
  bansos: ['bansos', 'bantuan', 'kis', 'bpjs', 'dtks', 'social aid'],
}

const has = (q: string, words: string[]) => words.some((w) => new RegExp(`(^|[^a-z])${w}`, 'i').test(q))

const T = {
  id: {
    syarat: 'Persyaratan',
    alur: 'Alur pengurusan',
    estimasi: 'Estimasi waktu',
    biaya: 'Biaya',
    next: 'Bawa berkas ke loket Kelurahan Tanjungsari pada jam layanan, atau ajukan online lewat Klampid New Generation.',
  },
  jv: {
    syarat: 'Syarat e',
    alur: 'Carane ngurus',
    estimasi: 'Suwene',
    biaya: 'Biaya',
    next: 'Gowo berkas e nang loket Kelurahan Tanjungsari pas jam layanan, utawa ngajukno online liwat Klampid New Generation.',
  },
  en: {
    syarat: 'Requirements',
    alur: 'Steps',
    estimasi: 'Estimated time',
    biaya: 'Fee',
    next: 'Bring your documents to the Tanjungsari office during service hours, or apply online via Klampid New Generation.',
  },
}

function serviceAnswer(s: Service, lang: Lang) {
  const t = T[lang]
  return `**${s.title}**\n\n${s.summary}\n\n**${t.syarat}:**\n${s.requirements.map((r) => `- ${r}`).join('\n')}\n\n**${t.alur}:**\n${s.steps
    .map((r, i) => `${i + 1}. ${r}`)
    .join('\n')}\n\n- **${t.estimasi}:** ${s.duration}\n- **${t.biaya}:** ${s.fee}${
    s.templates?.length
      ? `\n\n**${lang === 'en' ? 'Sample letter (PDF)' : 'Contoh berkas (PDF)'}:**\n${s.templates
          .map((id) => `- [${TEMPLATE_TITLES[id]}](${templateUrl(id)})`)
          .join('\n')}`
      : ''
  }${s.sourceUrl ? `\n\n[${lang === 'en' ? 'Official source (SSW Alfa)' : 'Sumber resmi SSW Alfa'}](${s.sourceUrl})` : ''}\n\n${t.next}`
}

function lembagaAnswer(q: string, data: PortalContent) {
  const rw = q.match(/rw\s*0?(\d{1,2})/i)?.[1]
  const rt = q.match(/rt\s*0?(\d{1,2})/i)?.[1]
  const rwN = rw ? Number(rw) : undefined
  const rtN = rt ? Number(rt) : undefined
  if (rwN === undefined && rtN === undefined) return null

  let rows = data.lembaga.filter((l) => l.lembaga !== 'LPMK')
  if (rwN !== undefined) rows = rows.filter((l) => l.rw === rwN)
  if (rtN !== undefined) rows = rows.filter((l) => l.lembaga === 'RT' && l.rt === rtN)
  else if (!/\bketua rt|daftar rt|semua rt/i.test(q)) rows = rows.filter((l) => l.lembaga === 'RW' || rwN !== undefined)

  if (rows.length === 0) {
    const wilayah = createWilayahData(data.lembaga, data.pegawai)
    return `Data ${rtN ? `RT ${pad2(rtN)} ` : ''}${rwN ? `RW ${pad2(rwN)}` : ''} tidak ditemukan. Kelurahan Tanjungsari memiliki ${wilayah.jumlahRW} RW: ${wilayah.rtPerRW.map((r) => `RW ${pad2(r.rw)} (${r.jumlahRT} RT)`).join(', ')}.`
  }

  const lines = rows.slice(0, 20).map((l) =>
    l.lembaga === 'RW'
      ? `- **Ketua RW ${pad2(l.rw)}** — ${l.ketua} · ${l.alamat} · [${l.telepon}](tel:${l.telepon})`
      : `- **RT ${pad2(l.rt)} / RW ${pad2(l.rw)}** — ${l.ketua} · ${l.alamat} · [${l.telepon}](tel:${l.telepon})`,
  )
  return `**Pengurus ${rtN ? `RT ${pad2(rtN)} ` : ''}${rwN ? `RW ${pad2(rwN)}` : ''} Kelurahan Tanjungsari** (periode 2023–2027)\n\n${lines.join('\n')}\n\nData lengkap tersedia di menu **Data & Peta Wilayah**.`
}

function pegawaiAnswer(data: PortalContent) {
  return `**Perangkat Kelurahan Tanjungsari**\n\n${data.pegawai.filter((p) => !p.jabatan.includes('Kontrak'))
    .map((p) => `- **${p.jabatan}** — ${p.nama} · [${p.telepon}](tel:${p.telepon})`)
    .join('\n')}\n\nKantor: ${KELURAHAN.telepon} · ${KELURAHAN.email}`
}

function templateListAnswer() {
  return `**Contoh berkas surat menyurat (PDF)**\n\n${Object.entries(TEMPLATE_TITLES)
    .map(([id, title]) => `- [${title}](${templateUrl(id)})`)
    .join('\n')}\n\nIsi template sesuai data asli, tempel meterai Rp10.000 bila diminta, lalu bawa ke loket kelurahan atau unggah di SSW Alfa.`
}

function wilayahAnswer(lang: Lang, data: PortalContent) {
  const w = createWilayahData(data.lembaga, data.pegawai)
  const penduduk = w.jumlahPenduduk.toLocaleString('id-ID')
  if (lang === 'en')
    return `**Tanjungsari Sub-district Area Data (${w.tahunData})**\n\n- **RW (community units):** ${w.jumlahRW} — ${w.daftarRW.join(', ')}\n- **RT (neighbourhood units):** ${w.jumlahRT} (${w.ketuaRTLaki} male and ${w.ketuaRTPerempuan} female RT heads)\n- **Population:** ${penduduk} people\n- **Head of sub-district (Lurah):** ${w.lurah}\n- **Postal code:** ${w.kodePos}\n\nThe area map is available in the **Data & Peta Wilayah** menu.`
  if (lang === 'jv')
    return `**Data Wilayah Kelurahan Tanjungsari (${w.tahunData})**\n\n- **Jumlah RW:** ${w.jumlahRW} — ${w.daftarRW.join(', ')}\n- **Jumlah RT:** ${w.jumlahRT} (ketua RT lanang ${w.ketuaRTLaki}, wedok ${w.ketuaRTPerempuan})\n- **Penduduk:** ${penduduk} jiwa\n- **Lurah:** ${w.lurah}\n- **Kode pos:** ${w.kodePos}\n\nPeta wilayah e iso dideleng nang menu **Data & Peta Wilayah**.`
  return `**Data Wilayah Kelurahan Tanjungsari (${w.tahunData})**\n\n- **Jumlah RW:** ${w.jumlahRW} — ${w.daftarRW.join(', ')}\n- **Jumlah RT:** ${w.jumlahRT} (ketua RT laki-laki ${w.ketuaRTLaki}, perempuan ${w.ketuaRTPerempuan})\n- **Jumlah penduduk:** ${penduduk} jiwa\n- **Lurah:** ${w.lurah}\n- **Kode pos:** ${w.kodePos}\n\nKantor kelurahan berada di wilayah RW 02. Peta batas wilayah bisa dilihat di menu **Data & Peta Wilayah**.`
}

function kontakAnswer(lang: Lang) {
  const k = KELURAHAN
  if (lang === 'en')
    return `**Tanjungsari Sub-district Office**\n\n- **Address:** ${k.alamat}\n- **Hours:** Monday – Friday, 07.30 – 16.00 WIB (closed on weekends and public holidays)\n- **Phone:** ${k.telepon}\n- **Email:** ${k.email}\n\n[Open in Google Maps](${k.mapsUrl})`
  if (lang === 'jv')
    return `**Kantor Kelurahan Tanjungsari**\n\n- **Alamat:** ${k.alamat}\n- **Jam bukak:** ${k.jamLayanan} (Sabtu, Minggu lan tanggal abang tutup)\n- **Telepon:** ${k.telepon}\n- **Email:** ${k.email}\n\n[Bukak nang Google Maps](${k.mapsUrl})`
  return `**Kantor Kelurahan Tanjungsari**\n\n- **Alamat:** ${k.alamat}\n- **Jam layanan:** ${k.jamLayanan} (Sabtu, Minggu & libur nasional tutup)\n- **Telepon:** ${k.telepon}\n- **Email:** ${k.email}\n\n[Buka di Google Maps](${k.mapsUrl})`
}

function pengumumanAnswer(lang: Lang, data: PortalContent) {
  const head = lang === 'en' ? '**Latest announcements**' : lang === 'jv' ? '**Pengumuman anyar**' : '**Info terbaru**'
  return `${head}\n\n${data.pengumuman
    .slice(0, 8)
    .map((a) => `- **${a.title}** (${a.date}) — ${a.body}`)
    .join('\n')}`
}

function pengaduanAnswer(lang: Lang) {
  if (lang === 'en')
    return `**How to file a complaint**\n\n1. Use the **Pengaduan Warga** menu in this portal to send a report to ${KELURAHAN.email}.\n2. For neighbourhood issues, report to your RT/RW first.\n3. For emergencies (fire, flood, accidents), call **112** (Surabaya Command Center).\n4. You can also use the **WargaKu Surabaya** app.`
  return `**Cara menyampaikan pengaduan**\n\n1. Gunakan menu **Pengaduan Warga** di portal ini untuk mengirim laporan ke ${KELURAHAN.email}.\n2. Untuk masalah lingkungan, laporkan terlebih dahulu ke ketua RT/RW setempat.\n3. Kondisi darurat (kebakaran, banjir, kecelakaan): hubungi **112** (Command Center Surabaya).\n4. Bisa juga melalui aplikasi **WargaKu Surabaya**.`
}

function helpAnswer(lang: Lang, data: PortalContent) {
  const list = data.layanan.map((s) => `- ${s.title}`).join('\n')
  if (lang === 'en')
    return `I can help with information about Tanjungsari sub-district. Try asking about:\n\n${list}\n- Number of RT/RW and population\n- Office hours and location\n- Announcements and complaints\n\nFor anything else, please contact the office at ${KELURAHAN.telepon}.`
  if (lang === 'jv')
    return `Aku iso mbantu informasi Kelurahan Tanjungsari. Coba takon soal:\n\n${list}\n- Jumlah RT/RW lan penduduk\n- Jam bukak lan lokasi kantor\n- Pengumuman lan pengaduan\n\nLek liyane, monggo hubungi kantor nang ${KELURAHAN.telepon}.`
  return `Saya bisa membantu informasi seputar Kelurahan Tanjungsari. Coba tanyakan tentang:\n\n${list}\n- Jumlah RT/RW dan penduduk\n- Jam layanan dan lokasi kantor\n- Pengumuman dan cara pengaduan\n\nUntuk pertanyaan lain, silakan hubungi kantor kelurahan di ${KELURAHAN.telepon}.`
}

export function localAnswer(question: string, lang: Lang, data: PortalContent) {
  const q = question.toLowerCase()

  const lembaga = lembagaAnswer(q, data)
  if (lembaga) return lembaga

  if (has(q, ['template', 'contoh surat', 'contoh berkas', 'format surat', 'pdf', 'blanko', 'formulir']) && !data.layanan.some((s) => has(q, SERVICE_KEYWORDS[s.id] ?? [])))
    return templateListAnswer()

  if (has(q, ['perangkat', 'pegawai', 'sekretaris', 'seksi', 'kasi', 'staf', 'staff', 'lurah siapa', 'siapa lurah']))
    return pegawaiAnswer(data)

  const matched = data.layanan.filter((s) => has(q, SERVICE_KEYWORDS[s.id] ?? []))
  if (matched.length > 0) return matched.slice(0, 2).map((s) => serviceAnswer(s, lang)).join('\n\n---\n\n')

  if (has(q, ['rt', 'rw', 'penduduk', 'warga ada', 'jiwa', 'wilayah', 'peta', 'lurah', 'kode pos', 'batas', 'population', 'map', 'area']))
    return wilayahAnswer(lang, data)

  if (has(q, ['jam', 'buka', 'bukak', 'lokasi', 'alamat', 'kantor', 'telepon', 'telp', 'email', 'kontak', 'rute', 'hours', 'address', 'where', 'contact']))
    return kontakAnswer(lang)
  if (has(q, ['pengumuman', 'kegiatan', 'posyandu', 'kerja bakti', 'info', 'berita', 'news', 'event']))
    return pengumumanAnswer(lang, data)
  if (has(q, ['aduan', 'pengaduan', 'lapor', 'keluhan', 'banjir', 'sampah', 'complain', 'report']))
    return pengaduanAnswer(lang)

  return helpAnswer(lang, data)
}
