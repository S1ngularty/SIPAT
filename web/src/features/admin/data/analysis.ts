import type { VideoStatus } from '../api/types'

export const CROP_OPTIONS = [
  { value: 'talong', label: 'Eggplant' },
  { value: 'kamatis', label: 'Tomato' },
  { value: 'sili', label: 'Chili' },
  { value: 'patatas', label: 'Potato' },
  { value: 'unknown', label: 'Unknown crop' },
] as const

const CROP_ALIASES: Record<string, string> = {
  eggplant_leaf: 'talong',
  eggplant_fruit: 'talong',
  eggplant: 'talong',
  talong: 'talong',
  tomato_leaf: 'kamatis',
  tomato_lear: 'kamatis',
  tomato: 'kamatis',
  kamatis: 'kamatis',
  chili_leaves: 'sili',
  chili_leaf: 'sili',
  chili: 'sili',
  sili: 'sili',
  potato_leaf: 'patatas',
  potato: 'patatas',
  patatas: 'patatas',
  unknown: 'unknown',
}

export function canonicalCropValue(value: string): string {
  const key = value.trim().toLowerCase().replace(/[\s-]+/g, '_')
  return CROP_ALIASES[key] ?? key
}

export const CONDITION_OPTIONS = [
  'Early Blight',
  'Healthy',
  'Late Blight',
  'Leaf Miner',
  'Leaf Mold',
  'Mosaic Virus',
  'Septoria',
  'Spider Mites',
  'Yellow Leaf Curl Virus',
  'Alternaria',
  'Downy Mildew',
  'Powdery Mildew',
  'Fruit Rot',
  'Melon Thrips',
  'Fruit Borer',
  'Aphids',
  'Flea Beetles',
  'Leaf Curl',
  'Anthracnose',
  'Bacterial Spot',
  'Cercospora Leaf Spot',
  'Bacterial Wilt',
  'Leaf Rust',
  'Looper',
] as const

export const statusLabels: Record<VideoStatus, string> = {
  pending_upload: 'Waiting for upload',
  uploaded: 'Queued',
  processing: 'Processing',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
}

export const statusTones: Record<VideoStatus, string> = {
  pending_upload: 'neutral',
  uploaded: 'warning',
  processing: 'sage',
  completed: 'success',
  failed: 'danger',
  cancelled: 'neutral',
}

export const statusFilters: Array<{ value: VideoStatus | 'all'; label: string }> =
  [
    { value: 'all', label: 'All' },
    { value: 'completed', label: 'Completed' },
    { value: 'uploaded', label: 'Queued' },
    { value: 'processing', label: 'Processing' },
    { value: 'failed', label: 'Failed' },
  ]

export function prettifyLabel(value: string | null | undefined): string {
  if (!value) return 'No finding'

  return value
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

export function cropLabel(value: string): string {
  const canonical = canonicalCropValue(value)

  return (
    CROP_OPTIONS.find((option) => option.value === canonical)?.label ??
    prettifyLabel(value)
  )
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—'

  return new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'

  return new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value))
}

export function markerColor(findingsCount: number): string {
  if (findingsCount >= 4) return '#b42318'
  if (findingsCount >= 2) return '#de8b4a'
  if (findingsCount === 1) return '#d9a441'
  return '#8daa79'
}

export function formatPercent(value: number): string {
  return `${value.toFixed(value % 1 === 0 ? 0 : 1)}%`
}
