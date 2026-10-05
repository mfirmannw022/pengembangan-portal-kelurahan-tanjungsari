import { ANNOUNCEMENTS, KELURAHAN, SERVICES, WILAYAH, type Service } from './kelurahan-data'

type Lang = 'id' | 'jv' | 'en'

const SERVICE_KEYWORDS: Record<string, string[]> = {
  ktp: ['ktp', 'e-ktp', 'ktp-el', 'kartu tanda penduduk', 'identity card', 'id card'],
  kk: ['kk', 'kartu keluarga', 'pecah kk', 'family card'],
  'akta-lahir': ['akta', 'akte', 'kelahiran', 'lahir', 'birth'],
  pindah: ['pindah', 'pindahan', 'skpwni', 'move', 'relocat'],
  sktm: ['sktm', 'tidak mampu', 'miskin', 'beasiswa', 'keringanan', 'low income'],
  bansos: ['bansos', 'bantuan', 'kis', 'bpjs', 'dtks', 'social aid'],
  domisili: ['domisili', 'tempat tinggal', 'kos', 'kontrak', 'residence'],
  sku: ['sku', 'usaha', 'umkm', 'dagang', 'business'],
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
    .join('\n')}\n\n- **${t.estimasi}:** ${s.duration}\n- **${t.biaya}:** ${s.fee}\n\n${t.next}`
}

function wilayahAnswer(lang: Lang) {
  const w = WILAYAH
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

function pengumumanAnswer(lang: Lang) {
  const head = lang === 'en' ? '**Latest announcements**' : lang === 'jv' ? '**Pengumuman anyar**' : '**Pengumuman terbaru**'
  return `${head}\n\n${ANNOUNCEMENTS.map((a) => `- **${a.title}** (${a.date}) — ${a.body}`).join('\n')}`
}

function pengaduanAnswer(lang: Lang) {
  if (lang === 'en')
    return `**How to file a complaint**\n\n1. Use the **Pengaduan Warga** menu in this portal to send a report to ${KELURAHAN.email}.\n2. For neighbourhood issues, report to your RT/RW first.\n3. For emergencies (fire, flood, accidents), call **112** (Surabaya Command Center).\n4. You can also use the **WargaKu Surabaya** app.`
  return `**Cara menyampaikan pengaduan**\n\n1. Gunakan menu **Pengaduan Warga** di portal ini untuk mengirim laporan ke ${KELURAHAN.email}.\n2. Untuk masalah lingkungan, laporkan terlebih dahulu ke ketua RT/RW setempat.\n3. Kondisi darurat (kebakaran, banjir, kecelakaan): hubungi **112** (Command Center Surabaya).\n4. Bisa juga melalui aplikasi **WargaKu Surabaya**.`
}

function helpAnswer(lang: Lang) {
  const list = SERVICES.map((s) => `- ${s.title}`).join('\n')
  if (lang === 'en')
    return `I can help with information about Tanjungsari sub-district. Try asking about:\n\n${list}\n- Number of RT/RW and population\n- Office hours and location\n- Announcements and complaints\n\nFor anything else, please contact the office at ${KELURAHAN.telepon}.`
  if (lang === 'jv')
    return `Aku iso mbantu informasi Kelurahan Tanjungsari. Coba takon soal:\n\n${list}\n- Jumlah RT/RW lan penduduk\n- Jam bukak lan lokasi kantor\n- Pengumuman lan pengaduan\n\nLek liyane, monggo hubungi kantor nang ${KELURAHAN.telepon}.`
  return `Saya bisa membantu informasi seputar Kelurahan Tanjungsari. Coba tanyakan tentang:\n\n${list}\n- Jumlah RT/RW dan penduduk\n- Jam layanan dan lokasi kantor\n- Pengumuman dan cara pengaduan\n\nUntuk pertanyaan lain, silakan hubungi kantor kelurahan di ${KELURAHAN.telepon}.`
}

export function localAnswer(question: string, lang: Lang = 'id') {
  const q = question.toLowerCase()

  if (has(q, ['rt', 'rw', 'penduduk', 'warga ada', 'jiwa', 'wilayah', 'peta', 'lurah', 'kode pos', 'population', 'map', 'area']))
    return wilayahAnswer(lang)

  const matched = SERVICES.filter((s) => has(q, SERVICE_KEYWORDS[s.id] ?? []))
  if (matched.length > 0) return matched.slice(0, 2).map((s) => serviceAnswer(s, lang)).join('\n\n---\n\n')

  if (has(q, ['jam', 'buka', 'bukak', 'lokasi', 'alamat', 'kantor', 'telepon', 'telp', 'email', 'kontak', 'rute', 'hours', 'address', 'where', 'contact']))
    return kontakAnswer(lang)
  if (has(q, ['pengumuman', 'kegiatan', 'posyandu', 'kerja bakti', 'info', 'berita', 'news', 'event']))
    return pengumumanAnswer(lang)
  if (has(q, ['aduan', 'pengaduan', 'lapor', 'keluhan', 'banjir', 'sampah', 'complain', 'report']))
    return pengaduanAnswer(lang)

  return helpAnswer(lang)
}
