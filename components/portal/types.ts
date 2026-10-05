export type View = 'chat' | 'layanan' | 'pengumuman' | 'pengaduan' | 'kontak' | 'wilayah'

export type Language = 'id' | 'jv' | 'en'

export const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'id', label: 'Indonesia' },
  { value: 'jv', label: 'Suroboyoan' },
  { value: 'en', label: 'English' },
]
