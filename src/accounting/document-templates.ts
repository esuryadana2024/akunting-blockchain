export const documentTemplates = [
  { id: 'classic', label: 'Klasik', description: 'Header rapi dengan garis hijau dan ringkasan di kanan.' },
  { id: 'emerald', label: 'Emerald', description: 'Header hijau penuh dengan tampilan formal.' },
  { id: 'minimal', label: 'Minimal', description: 'Tampilan bersih dengan garis dan ruang putih.' },
  { id: 'slate', label: 'Slate', description: 'Panel judul gelap dengan tabel kontras.' },
  { id: 'split', label: 'Split', description: 'Header dua sisi dengan aksen vertikal.' },
] as const

export type DocumentTemplateId = typeof documentTemplates[number]['id']

export function isDocumentTemplateId(value: string): value is DocumentTemplateId {
  return documentTemplates.some(template => template.id === value)
}

export function documentTemplateLabel(value: string): string {
  return documentTemplates.find(template => template.id === value)?.label ?? documentTemplates[0].label
}
