export const KELURAHAN = {
  nama: 'Kelurahan Tanjungsari',
  kecamatan: 'Kecamatan Sukomanunggal',
  kota: 'Kota Surabaya',
  alamat: 'Jl. Tanjungsari No. 72, Tanjungsari, Kec. Sukomanunggal, Kota Surabaya, Jawa Timur 60187',
  telepon: '(031) 7496640',
  email: 'kel_tanjungsari@surabaya.go.id',
  jamLayanan: 'Senin – Jumat, 07.30 – 16.00 WIB',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=-7.2601331,112.6913689',
  kantorKoordinat: [-7.2601331, 112.6913689] as [number, number],
}

export const WILAYAH = {
  lurah: 'Mohamad Feryadiwinarso',
  kodePos: '60187',
  jumlahRW: 4,
  jumlahRT: 47,
  ketuaRTLaki: 41,
  ketuaRTPerempuan: 6,
  jumlahPenduduk: 11983,
  tahunData: 2026,
  daftarRW: ['RW 01', 'RW 02', 'RW 03', 'RW 04'],
  sumber: 'Data publik Kelurahan Tanjungsari / Pemkot Surabaya (2026) dan batas wilayah OpenStreetMap',
}

export type ServiceCategory = 'Kependudukan' | 'Surat Keterangan' | 'Kesejahteraan' | 'Usaha'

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
}

export const SERVICES: Service[] = [
  {
    id: 'ktp',
    title: 'KTP-el Baru / Rusak / Hilang',
    category: 'Kependudukan',
    summary: 'Perekaman KTP pemula, penggantian KTP rusak, dan KTP hilang.',
    requirements: [
      'Fotokopi Kartu Keluarga (KK)',
      'Fotokopi Akta Kelahiran (untuk KTP pemula usia 17 tahun)',
      'Surat Pengantar RT/RW',
      'KTP lama yang rusak (untuk penggantian KTP rusak)',
      'Surat Keterangan Kehilangan dari Polsek Sukomanunggal (untuk KTP hilang)',
    ],
    steps: [
      'Minta surat pengantar ke RT/RW setempat',
      'Datang ke loket pelayanan kelurahan membawa berkas',
      'Verifikasi data oleh petugas',
      'Pengajuan diteruskan ke Dispendukcapil melalui Klampid New Generation',
    ],
    duration: '± 3–7 hari kerja',
    fee: 'Gratis',
    prompt: 'Apa saja syarat mengurus KTP-el baru, rusak, atau hilang di Kelurahan Tanjungsari?',
  },
  {
    id: 'kk',
    title: 'Kartu Keluarga (KK)',
    category: 'Kependudukan',
    summary: 'KK baru, pecah KK, tambah anggota keluarga, dan perubahan data.',
    requirements: [
      'KK lama (asli)',
      'Fotokopi KTP-el seluruh anggota keluarga dewasa',
      'Fotokopi Buku Nikah / Akta Perkawinan (untuk KK baru setelah menikah)',
      'Akta Kelahiran anak (untuk penambahan anggota)',
      'Surat Pengantar RT/RW',
    ],
    steps: [
      'Siapkan berkas dan surat pengantar RT/RW',
      'Ajukan di loket kelurahan atau via Klampid New Generation',
      'Petugas memverifikasi dan memproses',
      'KK dicetak mandiri (TTE) atau diambil di kelurahan',
    ],
    duration: '± 1–3 hari kerja',
    fee: 'Gratis',
    prompt: 'Bagaimana prosedur mengurus Kartu Keluarga baru atau pecah KK di Kelurahan Tanjungsari?',
  },
  {
    id: 'akta-lahir',
    title: 'Akta Kelahiran',
    category: 'Kependudukan',
    summary: 'Pencatatan kelahiran anak dan penerbitan akta kelahiran.',
    requirements: [
      'Surat Keterangan Lahir dari RS / Bidan / Puskesmas',
      'Fotokopi KK dan KTP-el kedua orang tua',
      'Fotokopi Buku Nikah / Akta Perkawinan orang tua',
      'Fotokopi KTP-el 2 orang saksi',
    ],
    steps: [
      'Kumpulkan berkas kelahiran',
      'Ajukan di kelurahan atau via Klampid New Generation',
      'Akta diterbitkan bersama pembaruan KK',
    ],
    duration: '± 1–3 hari kerja',
    fee: 'Gratis',
    prompt: 'Berkas apa saja yang perlu disiapkan untuk mengurus Akta Kelahiran anak?',
  },
  {
    id: 'pindah',
    title: 'Surat Pindah Penduduk',
    category: 'Kependudukan',
    summary: 'Pindah datang atau pindah keluar Kelurahan Tanjungsari.',
    requirements: [
      'KK asli dan fotokopi',
      'KTP-el asli pemohon',
      'Surat Pengantar RT/RW asal',
      'Alamat tujuan lengkap (RT/RW, kelurahan, kecamatan, kota)',
    ],
    steps: [
      'Minta surat pengantar RT/RW',
      'Ajukan di loket kelurahan',
      'Penerbitan SKPWNI oleh Dispendukcapil',
      'Lapor kedatangan di kelurahan tujuan',
    ],
    duration: '± 1–3 hari kerja',
    fee: 'Gratis',
    prompt: 'Apa prosedur dan berkas untuk Surat Pindah datang atau keluar Tanjungsari?',
  },
  {
    id: 'sktm',
    title: 'Surat Keterangan Tidak Mampu (SKTM)',
    category: 'Kesejahteraan',
    summary: 'Untuk beasiswa, keringanan biaya rumah sakit, dan bantuan sosial.',
    requirements: [
      'Fotokopi KK dan KTP-el pemohon / orang tua',
      'Surat Pengantar RT/RW yang menyatakan keluarga tidak mampu',
      'Surat Pernyataan Tidak Mampu bermeterai Rp10.000',
      'Foto kondisi rumah (bila diminta saat verifikasi)',
    ],
    steps: [
      'Minta surat pengantar RT/RW',
      'Isi surat pernyataan di kelurahan',
      'Verifikasi oleh petugas Kesra',
      'SKTM ditandatangani Lurah',
    ],
    duration: '1 hari kerja',
    fee: 'Gratis',
    prompt: 'Apa persyaratan membuat SKTM untuk sekolah atau rumah sakit?',
  },
  {
    id: 'bansos',
    title: 'Bantuan Sosial & KIS',
    category: 'Kesejahteraan',
    summary: 'Pendaftaran DTKS, bantuan sosial Pemkot, dan KIS / BPJS PBI.',
    requirements: [
      'Fotokopi KK dan KTP-el',
      'Surat Pengantar RT/RW',
      'Data penghasilan / kondisi ekonomi keluarga',
    ],
    steps: [
      'Laporkan ke RT/RW untuk usulan',
      'Pendataan oleh petugas kelurahan',
      'Verifikasi lapangan dan musyawarah kelurahan',
      'Penetapan oleh Dinas Sosial Kota Surabaya',
    ],
    duration: 'Mengikuti jadwal verifikasi Dinsos',
    fee: 'Gratis',
    prompt: 'Bagaimana cara mengajukan bantuan sosial atau KIS di Surabaya?',
  },
  {
    id: 'domisili',
    title: 'Surat Keterangan Domisili',
    category: 'Surat Keterangan',
    summary: 'Keterangan tempat tinggal untuk keperluan administrasi.',
    requirements: [
      'Fotokopi KTP-el dan KK',
      'Surat Pengantar RT/RW',
      'Surat keterangan tempat tinggal / kontrak (bila bukan penduduk asli)',
    ],
    steps: ['Minta surat pengantar RT/RW', 'Ajukan di loket kelurahan', 'Surat ditandatangani Lurah'],
    duration: '1 hari kerja',
    fee: 'Gratis',
    prompt: 'Apa syarat membuat Surat Keterangan Domisili di Kelurahan Tanjungsari?',
  },
  {
    id: 'sku',
    title: 'Surat Keterangan Usaha (SKU)',
    category: 'Usaha',
    summary: 'Keterangan usaha untuk UMKM, pinjaman, atau perizinan.',
    requirements: [
      'Fotokopi KTP-el dan KK',
      'Surat Pengantar RT/RW',
      'Foto lokasi / tempat usaha',
      'Keterangan jenis usaha',
    ],
    steps: [
      'Minta surat pengantar RT/RW',
      'Ajukan di loket kelurahan',
      'Verifikasi lokasi usaha (bila diperlukan)',
      'Surat ditandatangani Lurah',
    ],
    duration: '1–2 hari kerja',
    fee: 'Gratis',
    prompt: 'Bagaimana syarat membuat Surat Keterangan Usaha (SKU) untuk UMKM?',
  },
]

export type Announcement = {
  id: string
  title: string
  date: string
  tag: 'Kegiatan' | 'Layanan' | 'Kesehatan' | 'Lingkungan'
  body: string
}

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'posyandu',
    title: 'Jadwal Posyandu Balita & Lansia Bulan Ini',
    date: '2026-05-12',
    tag: 'Kesehatan',
    body: 'Posyandu balita dan lansia dilaksanakan di masing-masing balai RW. Mohon membawa buku KIA / KMS.',
  },
  {
    id: 'kerja-bakti',
    title: 'Kerja Bakti Serentak Bersih Saluran',
    date: '2026-05-17',
    tag: 'Lingkungan',
    body: 'Dalam rangka antisipasi genangan, seluruh RW diimbau melaksanakan kerja bakti pembersihan saluran mulai pukul 07.00 WIB.',
  },
  {
    id: 'klampid',
    title: 'Pengurusan Adminduk via Klampid New Generation',
    date: '2026-05-05',
    tag: 'Layanan',
    body: 'Warga dapat mengajukan KK, akta, dan surat pindah secara online melalui Klampid New Generation tanpa harus antre di kantor.',
  },
  {
    id: 'musrenbang',
    title: 'Musyawarah Kelurahan (Muskel) Usulan Pembangunan',
    date: '2026-05-21',
    tag: 'Kegiatan',
    body: 'Ketua RT/RW dan LPMK diundang menghadiri Muskel di Balai Kelurahan Tanjungsari pukul 09.00 WIB.',
  },
]

export const SUGGESTIONS = [
  { label: 'Syarat KTP baru', prompt: 'Apa saja syarat membuat KTP-el baru?' },
  { label: 'Ngurus surat pindah', prompt: 'Lek kate ngurus surat pindah syarat e opo wae?' },
  { label: 'SKTM untuk sekolah', prompt: 'Persyaratan Surat Keterangan Tidak Mampu untuk sekolah' },
  { label: 'Jam & lokasi kantor', prompt: 'Jam berapa kantor kelurahan buka dan di mana lokasinya?' },
  { label: 'Jumlah RT & RW', prompt: 'Ada berapa RT dan RW di Kelurahan Tanjungsari?' },
]

export function buildKnowledgeBase() {
  const services = SERVICES.map(
    (s) =>
      `### ${s.title} (${s.category})\nSyarat:\n${s.requirements.map((r) => `- ${r}`).join('\n')}\nAlur:\n${s.steps
        .map((r, i) => `${i + 1}. ${r}`)
        .join('\n')}\nEstimasi: ${s.duration}. Biaya: ${s.fee}.`,
  ).join('\n\n')

  const news = ANNOUNCEMENTS.map((a) => `- ${a.date} [${a.tag}] ${a.title}: ${a.body}`).join('\n')

  return `## Profil
${KELURAHAN.nama}, ${KELURAHAN.kecamatan}, ${KELURAHAN.kota}.
Alamat: ${KELURAHAN.alamat}
Telepon: ${KELURAHAN.telepon}
Email: ${KELURAHAN.email}
Jam layanan: ${KELURAHAN.jamLayanan}. Sabtu, Minggu, dan libur nasional tutup.
Layanan online adminduk Surabaya: Klampid New Generation (klampid.disdukcapil.surabaya.go.id).
Pengaduan warga Kota Surabaya: Command Center 112 dan WargaKu Surabaya.

## Data Wilayah (${WILAYAH.tahunData})
Lurah: ${WILAYAH.lurah}
Kode pos: ${WILAYAH.kodePos}
Jumlah RW: ${WILAYAH.jumlahRW} (${WILAYAH.daftarRW.join(', ')})
Jumlah RT: ${WILAYAH.jumlahRT} (ketua RT laki-laki ${WILAYAH.ketuaRTLaki}, perempuan ${WILAYAH.ketuaRTPerempuan})
Jumlah penduduk: ${WILAYAH.jumlahPenduduk.toLocaleString('id-ID')} jiwa
Kantor kelurahan berada di wilayah RW 02. Peta wilayah tersedia di menu "Data & Peta Wilayah".
Rincian jumlah RT per RW belum tersedia di data publik; tanyakan langsung ke kantor kelurahan.

## Layanan
${services}

## Pengumuman terbaru
${news}`
}
