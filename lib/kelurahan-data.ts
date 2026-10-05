import lembagaJson from './data/lembaga.json'
import pegawaiJson from './data/pegawai.json'

export const SOURCE_URL = 'https://pemerintahan.surabaya.go.id/kelurahan-tanjungsari'

export const KELURAHAN = {
  nama: 'Kelurahan Tanjungsari',
  kecamatan: 'Kecamatan Sukomanunggal',
  kota: 'Kota Surabaya',
  alamat: 'Jl. Tanjungsari No. 72, Tanjungsari, Kec. Sukomanunggal, Kota Surabaya, Jawa Timur 60187',
  telepon: '(031) 7496640',
  email: 'tanjungsari.kelurahan@gmail.com',
  instagram: 'https://www.instagram.com/kel_tanjungsari.sby/',
  jamLayanan: 'Senin – Jumat, 07.30 – 16.00 WIB',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=-7.2601331,112.6913689',
  kantorKoordinat: [-7.2601331, 112.6913689] as [number, number],
  batas: {
    utara: 'Rumah penduduk',
    timur: 'Rumah penduduk',
    selatan: 'Jalan Raya Tanjungsari',
    barat: 'Jalan Tanjungsari Jaya',
  },
  visi: 'Gotong Royong menuju Surabaya Kota Dunia yang maju, humanis dan berkelanjutan',
}

export type Lembaga = {
  lembaga: 'LPMK' | 'RW' | 'RT'
  rw: number
  rt: number
  ketua: string
  alamat: string
  periode: string
  telepon: string
  jenisKelamin: 'L' | 'P'
}

export type Pegawai = { nama: string; jabatan: string; telepon: string }

export const LEMBAGA = lembagaJson as Lembaga[]
export const PEGAWAI = pegawaiJson as Pegawai[]

const RT_LIST = LEMBAGA.filter((l) => l.lembaga === 'RT')
const RW_LIST = LEMBAGA.filter((l) => l.lembaga === 'RW')

export const WILAYAH = {
  lurah: PEGAWAI.find((p) => p.jabatan === 'Lurah')?.nama ?? 'SRI HERLIYATI, SE',
  kodePos: '60187',
  jumlahRW: RW_LIST.length,
  jumlahRT: RT_LIST.length,
  ketuaRTLaki: RT_LIST.filter((r) => r.jenisKelamin === 'L').length,
  ketuaRTPerempuan: RT_LIST.filter((r) => r.jenisKelamin === 'P').length,
  jumlahPenduduk: 11983,
  tahunData: 2026,
  daftarRW: RW_LIST.map((r) => `RW ${String(r.rw).padStart(2, '0')}`),
  rtPerRW: RW_LIST.map((r) => ({ rw: r.rw, jumlahRT: RT_LIST.filter((x) => x.rw === r.rw).length })),
  sumber: 'Portal resmi Kelurahan Tanjungsari (pemerintahan.surabaya.go.id), periode pengurus 2023–2027',
}

export const pad2 = (n: number) => String(n).padStart(2, '0')

export type ServiceCategory = 'Kependudukan' | 'Surat Keterangan' | 'Surat Pernyataan' | 'Kesejahteraan' | 'Usaha'

export type Service = {
  id: string
  title: string
  category: ServiceCategory
  summary: string
  requirements: string[]
  steps: string[]
  duration: string
  fee: string
  prompt: string
  templates?: string[]
  sourceUrl?: string
}

const SSW = 'https://sswalfa.surabaya.go.id/info/detail/'
const ALUR_SSW = [
  'Minta Surat Pengantar RT/RW (bila dipersyaratkan)',
  'Ajukan permohonan online di SSW Alfa (sswalfa.surabaya.go.id) atau datang ke loket kelurahan',
  'Unggah / serahkan berkas persyaratan',
  'Verifikasi oleh petugas kelurahan',
  'Dokumen terbit dan dapat diunduh / diambil',
]

export const SERVICES: Service[] = [
  {
    id: 'ktp',
    title: 'KTP-el Baru / Rusak / Hilang',
    category: 'Kependudukan',
    summary: 'Perekaman KTP pemula, penggantian KTP rusak, dan KTP hilang (Adminduk).',
    requirements: [
      'Kartu Keluarga (KK)',
      'Akta Kelahiran (untuk KTP pemula usia 17 tahun)',
      'KTP lama yang rusak (untuk penggantian KTP rusak)',
      'Surat Keterangan Kehilangan dari Kepolisian (untuk KTP hilang)',
    ],
    steps: [
      'Ajukan online via Klampid New Generation atau datang ke loket kelurahan',
      'Verifikasi data oleh petugas',
      'Perekaman biometrik (KTP pemula)',
      'Pencetakan KTP-el oleh Dispendukcapil',
    ],
    duration: '± 3–7 hari kerja',
    fee: 'Gratis',
    prompt: 'Apa saja syarat mengurus KTP-el baru, rusak, atau hilang di Kelurahan Tanjungsari?',
    templates: ['pengantar-rt'],
  },
  {
    id: 'kk',
    title: 'Kartu Keluarga (KK)',
    category: 'Kependudukan',
    summary: 'KK baru, pecah KK, tambah anggota keluarga, dan perubahan data.',
    requirements: [
      'KK lama (asli)',
      'KTP-el seluruh anggota keluarga dewasa',
      'Buku Nikah / Akta Perkawinan (untuk KK baru setelah menikah)',
      'Akta Kelahiran anak (untuk penambahan anggota)',
    ],
    steps: [
      'Ajukan di loket kelurahan atau via Klampid New Generation',
      'Petugas memverifikasi dan memproses',
      'KK dicetak mandiri (TTE) atau diambil di kelurahan',
    ],
    duration: '± 1–3 hari kerja',
    fee: 'Gratis',
    prompt: 'Bagaimana prosedur mengurus Kartu Keluarga baru atau pecah KK di Kelurahan Tanjungsari?',
    templates: ['pengantar-rt'],
  },
  {
    id: 'akta-lahir',
    title: 'Akta Kelahiran',
    category: 'Kependudukan',
    summary: 'Pencatatan kelahiran anak dan penerbitan akta kelahiran.',
    requirements: [
      'Surat Keterangan Lahir dari RS / Bidan / Puskesmas',
      'KK dan KTP-el kedua orang tua',
      'Buku Nikah / Akta Perkawinan orang tua',
      'KTP-el 2 orang saksi',
    ],
    steps: ['Kumpulkan berkas kelahiran', 'Ajukan di kelurahan atau via Klampid New Generation', 'Akta diterbitkan bersama pembaruan KK'],
    duration: '± 1–3 hari kerja',
    fee: 'Gratis',
    prompt: 'Berkas apa saja yang perlu disiapkan untuk mengurus Akta Kelahiran anak?',
  },
  {
    id: 'pindah',
    title: 'Surat Pindah (SKPWNI / SKDWNI)',
    category: 'Kependudukan',
    summary: 'Pindah keluar (SKPWNI) atau pindah datang (SKDWNI) Kelurahan Tanjungsari.',
    requirements: ['KK asli', 'KTP-el asli pemohon', 'Alamat tujuan lengkap (RT/RW, kelurahan, kecamatan, kota)'],
    steps: [
      'Ajukan di loket kelurahan atau via Klampid New Generation',
      'Penerbitan SKPWNI oleh Dispendukcapil',
      'Lapor kedatangan di kelurahan tujuan (SKDWNI)',
    ],
    duration: '± 1–3 hari kerja',
    fee: 'Gratis',
    prompt: 'Apa prosedur dan berkas untuk Surat Pindah datang atau keluar Tanjungsari?',
    templates: ['pengantar-rt'],
  },
  {
    id: 'pengantar-nikah',
    title: 'Surat Pengantar Nikah',
    category: 'Surat Keterangan',
    summary: 'Surat pengantar untuk pendaftaran pernikahan di KUA / Dispendukcapil.',
    requirements: ['Surat Pengantar RT/RW', 'KK asli pemohon', 'KTP-el calon pengantin', 'Akta Kelahiran', 'Pas foto calon pengantin'],
    steps: ALUR_SSW,
    duration: '1 hari kerja',
    fee: 'Gratis',
    prompt: 'Apa syarat membuat Surat Pengantar Nikah di Kelurahan Tanjungsari?',
    templates: ['pengantar-rt', 'pernyataan-belum-menikah'],
    sourceUrl: `${SSW}surat-pengantar-nikah`,
  },
  {
    id: 'skaw',
    title: 'Surat Keterangan Ahli Waris (SKAW)',
    category: 'Surat Keterangan',
    summary: 'Keterangan ahli waris untuk pengurusan harta peninggalan, tabungan, atau pensiun.',
    requirements: [
      'Surat Pengantar RT/RW',
      'Akta Kematian pewaris',
      'KK dan KTP-el seluruh ahli waris',
      'Surat Pernyataan Ahli Waris bermeterai Rp10.000 diketahui 2 saksi',
      'Buku Nikah / Akta Perkawinan pewaris',
    ],
    steps: ALUR_SSW,
    duration: '3 hari kerja',
    fee: 'Gratis',
    prompt: 'Apa syarat mengurus Surat Keterangan Ahli Waris (SKAW)?',
    templates: ['pernyataan-ahli-waris'],
    sourceUrl: `${SSW}surat-keterangan-ahli-waris-skaw`,
  },
  {
    id: 'domisili-lembaga',
    title: 'Surat Keterangan Domisili Lembaga / Usaha',
    category: 'Usaha',
    summary: 'Domisili untuk lembaga berbadan hukum/usaha maupun non-berbadan hukum/usaha.',
    requirements: [
      'Dokumen legal yang memuat nama lembaga, penanggung jawab, dan alamat (AD/ART atau Akta Pendirian)',
      'Identitas kependudukan penanggung jawab (KK atau dokumen kependudukan lain selain KTP)',
      'Fotokopi KTP penanggung jawab',
      'Foto lokasi usaha',
      'Dokumen legal penggunaan alamat usaha (perjanjian sewa / kontrak)',
    ],
    steps: ALUR_SSW,
    duration: 'Selesai di hari yang sama (hari & jam kerja)',
    fee: 'Gratis',
    prompt: 'Apa syarat membuat Surat Keterangan Domisili Lembaga atau usaha?',
    templates: ['permohonan-domisili'],
    sourceUrl: `${SSW}rangkaian-pelayanan-surat-keterangan-domisili-lembaga-berbadan-hukum-lembaga-berbadan-usaha-lembaga-non-berbadan-hukum-dan-lembaga-non-berbadan-usaha`,
  },
  {
    id: 'belum-menikah',
    title: 'Surat Pernyataan Belum Pernah Menikah',
    category: 'Surat Pernyataan',
    summary: 'Pernyataan status belum pernah menikah untuk keperluan administrasi.',
    requirements: ['KK asli pemohon', 'Surat Pernyataan bermeterai Rp10.000 yang menyatakan belum pernah menikah'],
    steps: ALUR_SSW,
    duration: 'Selesai di hari yang sama (hari & jam kerja)',
    fee: 'Gratis',
    prompt: 'Apa syarat Surat Pernyataan Belum Pernah Menikah?',
    templates: ['pernyataan-belum-menikah'],
    sourceUrl: `${SSW}rangkaian-pelayanan-surat-pernyataan-belum-pernah-menikah`,
  },
  {
    id: 'belum-menikah-lagi',
    title: 'Surat Pernyataan Belum Menikah Lagi (Janda/Duda)',
    category: 'Surat Pernyataan',
    summary: 'Pernyataan belum menikah lagi bagi janda atau duda.',
    requirements: [
      'KK asli pemohon',
      'Fotokopi Akta Cerai / Akta Kematian pasangan',
      'Surat Pernyataan bermeterai Rp10.000 yang menyatakan belum pernah menikah lagi',
    ],
    steps: ALUR_SSW,
    duration: 'Selesai di hari yang sama (hari & jam kerja)',
    fee: 'Gratis',
    prompt: 'Apa syarat Surat Pernyataan Belum Menikah Lagi bagi janda atau duda?',
    templates: ['pernyataan-belum-menikah-lagi'],
    sourceUrl: `${SSW}rangkaian-pelayanan-surat-pernyataan-belum-menikah-lagi-bagi-jandaduda`,
  },
  {
    id: 'tidak-memiliki-rumah',
    title: 'Surat Pernyataan Tidak / Belum Memiliki Rumah',
    category: 'Surat Pernyataan',
    summary: 'Untuk pengajuan Rusunawa, KPR subsidi, atau bantuan perumahan.',
    requirements: [
      'KK asli pemohon',
      'KTP pemohon',
      'Form Permohonan Rusunawa dari Dinas Perumahan Rakyat dan Kawasan Permukiman serta Pertanahan (khusus belum memiliki rumah / Rusunawa)',
    ],
    steps: ALUR_SSW,
    duration: 'Selesai di hari yang sama (hari & jam kerja)',
    fee: 'Gratis',
    prompt: 'Apa syarat Surat Pernyataan Tidak Memiliki Rumah untuk Rusunawa?',
    templates: ['pernyataan-tidak-memiliki-rumah'],
    sourceUrl: `${SSW}rangkaian-pelayanan-surat-pernyataan-tidak-memiliki-rumah`,
  },
  {
    id: 'penghasilan',
    title: 'Surat Pernyataan Penghasilan (Non Formal)',
    category: 'Surat Pernyataan',
    summary: 'Pernyataan penghasilan bagi pekerja non-formal (pedagang, buruh lepas, ojek, dll).',
    requirements: ['KK asli pemohon'],
    steps: ALUR_SSW,
    duration: 'Selesai di hari yang sama (hari & jam kerja)',
    fee: 'Gratis',
    prompt: 'Apa syarat Surat Pernyataan Penghasilan untuk pekerja non formal?',
    templates: ['pernyataan-penghasilan'],
    sourceUrl: `${SSW}rangkaian-pelayanan-surat-pernyataan-penghasilan-untuk-non-formal`,
  },
  {
    id: 'kuasa-pensiun',
    title: 'Surat Kuasa Khusus Pembayaran Pensiun',
    category: 'Surat Keterangan',
    summary: 'Legalisasi surat kuasa pengambilan uang pensiun.',
    requirements: ['Surat Pengantar RT/RW', 'KK asli pemohon'],
    steps: ALUR_SSW,
    duration: 'Selesai di hari yang sama (hari & jam kerja)',
    fee: 'Gratis',
    prompt: 'Bagaimana cara mengurus Surat Kuasa Khusus Pembayaran Pensiun?',
    templates: ['kuasa-pensiun', 'pengantar-rt'],
    sourceUrl: `${SSW}pelayanan-surat-kuasa-khusus-untuk-pembayaran-pensiun`,
  },
  {
    id: 'bpkb-hilang',
    title: 'Surat Permohonan Penerbitan BPKB Hilang',
    category: 'Surat Keterangan',
    summary: 'Surat permohonan dari kelurahan untuk penerbitan ulang BPKB yang hilang.',
    requirements: [
      'Surat Pengantar RT/RW',
      'Fotokopi KTP',
      'Fotokopi KK pemohon',
      'Fotokopi STNK kendaraan yang bersangkutan',
      'Fotokopi Surat Pernyataan sebagai pemilik kendaraan (watermark Ditlantas)',
      'Bukti pembelian kendaraan (bila BPKB belum balik nama pemohon)',
      'Surat Laporan Kehilangan dari Kepolisian',
    ],
    steps: ALUR_SSW,
    duration: 'Selesai di hari yang sama (hari & jam kerja)',
    fee: 'Gratis',
    prompt: 'Apa syarat surat permohonan penerbitan BPKB yang hilang?',
    templates: ['pengantar-rt'],
    sourceUrl: `${SSW}pelayanan-surat-permohonan-penerbitan-bpkb-untuk-kehilangan-bpkpb`,
  },
  {
    id: 'sktm',
    title: 'Surat Keterangan Tidak Mampu (SKTM)',
    category: 'Kesejahteraan',
    summary: 'Untuk beasiswa, keringanan biaya rumah sakit, dan bantuan sosial.',
    requirements: [
      'KK dan KTP-el pemohon / orang tua',
      'Surat Pengantar RT/RW',
      'Surat Pernyataan Tidak Mampu bermeterai Rp10.000',
    ],
    steps: ['Minta surat pengantar RT/RW', 'Ajukan di loket kelurahan', 'Verifikasi oleh Seksi Kesra', 'SKTM ditandatangani Lurah'],
    duration: '1 hari kerja',
    fee: 'Gratis',
    prompt: 'Apa persyaratan membuat SKTM untuk sekolah atau rumah sakit?',
    templates: ['pernyataan-tidak-mampu', 'pengantar-rt'],
  },
  {
    id: 'bansos',
    title: 'Bantuan Sosial & KIS',
    category: 'Kesejahteraan',
    summary: 'Pendaftaran DTKS / DTSEN, bantuan sosial Pemkot, dan KIS / BPJS PBI.',
    requirements: ['KK dan KTP-el', 'Surat Pengantar RT/RW', 'Data penghasilan / kondisi ekonomi keluarga'],
    steps: [
      'Laporkan ke RT/RW untuk usulan',
      'Pendataan oleh petugas kelurahan',
      'Verifikasi lapangan dan musyawarah kelurahan',
      'Penetapan oleh Dinas Sosial Kota Surabaya',
    ],
    duration: 'Mengikuti jadwal verifikasi Dinsos',
    fee: 'Gratis',
    prompt: 'Bagaimana cara mengajukan bantuan sosial atau KIS di Surabaya?',
    templates: ['pengantar-rt', 'pernyataan-penghasilan'],
  },
]

export const TEMPLATE_TITLES: Record<string, string> = {
  'pengantar-rt': 'Surat Pengantar RT/RW',
  'pernyataan-belum-menikah': 'Surat Pernyataan Belum Pernah Menikah',
  'pernyataan-belum-menikah-lagi': 'Surat Pernyataan Belum Menikah Lagi (Janda/Duda)',
  'pernyataan-tidak-memiliki-rumah': 'Surat Pernyataan Tidak Memiliki Rumah',
  'pernyataan-penghasilan': 'Surat Pernyataan Penghasilan',
  'pernyataan-tidak-mampu': 'Surat Pernyataan Tidak Mampu',
  'pernyataan-ahli-waris': 'Surat Pernyataan Ahli Waris',
  'permohonan-domisili': 'Surat Permohonan Keterangan Domisili Lembaga/Usaha',
  'kuasa-pensiun': 'Surat Kuasa Khusus Pengambilan Pensiun',
}

export const templateUrl = (id: string) => `/api/template/${id}`

export type Announcement = {
  id: string
  title: string
  date: string
  tag: string
  body: string
}

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'klampid',
    title: 'Pengurusan Adminduk via Klampid New Generation',
    date: '2026-05-05',
    tag: 'Layanan',
    body: 'Warga dapat mengajukan KK, akta, KIA, dan surat pindah secara online melalui Klampid New Generation tanpa harus antre di kantor.',
  },
  {
    id: 'ssw',
    title: 'Surat Pernyataan & Keterangan Kini via SSW Alfa',
    date: '2026-05-02',
    tag: 'Layanan',
    body: 'Surat pernyataan belum menikah, tidak memiliki rumah, penghasilan non formal, SKAW, dan domisili lembaga dapat diajukan melalui sswalfa.surabaya.go.id.',
  },
]

export const SUGGESTIONS = [
  { label: 'Syarat KTP baru', prompt: 'Apa saja syarat membuat KTP-el baru?' },
  { label: 'Surat belum menikah', prompt: 'Syarat dan contoh Surat Pernyataan Belum Pernah Menikah' },
  { label: 'Ahli waris (SKAW)', prompt: 'Apa syarat mengurus Surat Keterangan Ahli Waris?' },
  { label: 'Ketua RT saya', prompt: 'Siapa ketua RT 05 RW 02 dan nomor teleponnya?' },
  { label: 'Jumlah RT & RW', prompt: 'Ada berapa RT dan RW di Kelurahan Tanjungsari?' },
]

export function findLembaga(rw?: number, rt?: number) {
  return LEMBAGA.filter((l) => (rw === undefined || l.rw === rw) && (rt === undefined || l.rt === rt))
}

export function buildKnowledgeBase(extraNews: Announcement[] = []) {
  const services = SERVICES.map(
    (s) =>
      `### ${s.title} (${s.category})\nSyarat:\n${s.requirements.map((r) => `- ${r}`).join('\n')}\nAlur:\n${s.steps
        .map((r, i) => `${i + 1}. ${r}`)
        .join('\n')}\nEstimasi: ${s.duration}. Biaya: ${s.fee}.${
        s.templates?.length
          ? `\nContoh template PDF: ${s.templates.map((t) => `[${TEMPLATE_TITLES[t]}](${templateUrl(t)})`).join(', ')}`
          : ''
      }${s.sourceUrl ? `\nSumber resmi: ${s.sourceUrl}` : ''}`,
  ).join('\n\n')

  const news = [...extraNews, ...ANNOUNCEMENTS].map((a) => `- ${a.date} [${a.tag}] ${a.title}: ${a.body}`).join('\n')
  const pegawai = PEGAWAI.map((p) => `- ${p.nama} — ${p.jabatan} — ${p.telepon}`).join('\n')
  const lembaga = LEMBAGA.map((l) =>
    l.lembaga === 'LPMK'
      ? `- Ketua LPMK: ${l.ketua}, alamat ${l.alamat}, telp ${l.telepon}`
      : l.lembaga === 'RW'
        ? `- Ketua RW ${pad2(l.rw)}: ${l.ketua}, alamat ${l.alamat}, telp ${l.telepon}`
        : `- Ketua RT ${pad2(l.rt)} RW ${pad2(l.rw)}: ${l.ketua}, alamat ${l.alamat}, telp ${l.telepon}`,
  ).join('\n')

  return `## Profil
${KELURAHAN.nama}, ${KELURAHAN.kecamatan}, ${KELURAHAN.kota}.
Alamat: ${KELURAHAN.alamat}
Telepon: ${KELURAHAN.telepon} · Email: ${KELURAHAN.email} · Instagram: ${KELURAHAN.instagram}
Jam layanan: ${KELURAHAN.jamLayanan}. Sabtu, Minggu, dan libur nasional tutup.
Batas wilayah: utara ${KELURAHAN.batas.utara}, timur ${KELURAHAN.batas.timur}, selatan ${KELURAHAN.batas.selatan}, barat ${KELURAHAN.batas.barat}.
Visi: ${KELURAHAN.visi}
Layanan Adminduk online: Klampid New Generation. Surat keterangan/pernyataan online: SSW Alfa (sswalfa.surabaya.go.id).
Pengaduan Media Center Surabaya: aplikasi WargaKu, mediacenter.surabaya.go.id, WA 081230257000. Darurat: 112.

## Data Wilayah (periode 2023–2027)
Lurah: ${WILAYAH.lurah}
Jumlah RW: ${WILAYAH.jumlahRW}; Jumlah RT: ${WILAYAH.jumlahRT} (ketua RT laki-laki ${WILAYAH.ketuaRTLaki}, perempuan ${WILAYAH.ketuaRTPerempuan}); LPMK: 1
RT per RW: ${WILAYAH.rtPerRW.map((r) => `RW ${pad2(r.rw)} = ${r.jumlahRT} RT`).join(', ')}
Jumlah penduduk: ${WILAYAH.jumlahPenduduk.toLocaleString('id-ID')} jiwa

## Perangkat Kelurahan
${pegawai}

## Ketua LPMK, RW dan RT
${lembaga}

## Layanan & Surat Menyurat
${services}

## Info terbaru
${news}`
}
