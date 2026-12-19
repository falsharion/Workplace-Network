// Shared gallery types + album list (safe to import from client components).

export type MediaType = 'photo' | 'video'

export interface GalleryMedia {
  type: MediaType
  url: string
  name: string
}

export interface GalleryAlbumMeta {
  /** Also the folder name inside the Supabase Storage `gallery` bucket. */
  slug: string
  title: string
  /** Shown under the title on the album page, after the counts. */
  tagline: string
}

export interface GalleryAlbumSummary extends GalleryAlbumMeta {
  coverUrl: string | null
  photoCount: number
  videoCount: number
}

export interface GalleryAlbum extends GalleryAlbumSummary {
  media: GalleryMedia[]
}

/**
 * The albums shown in the Gallery section, in display order.
 * To add an album: add an entry here and create a folder with the same
 * `slug` in the Supabase Storage `gallery` bucket.
 */
export const GALLERY_ALBUMS: GalleryAlbumMeta[] = [
  {
    slug: 'physical-conference',
    title: 'Physical Conference',
    tagline: 'from our in-person gatherings',
  },
  {
    slug: 'virtual-conference',
    title: 'Virtual Conference',
    tagline: 'from our online gatherings',
  },
  {
    slug: 'worship-session',
    title: 'Worship Session',
    tagline: 'from our worship sessions',
  },
  {
    slug: 'hangout',
    title: 'Hangout',
    tagline: 'from our community hangouts',
  },
]

const VIDEO_EXTENSIONS = ['mp4', 'mov', 'webm', 'm4v']
const PHOTO_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif']

export function mediaTypeFromName(name: string): MediaType | null {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  if (VIDEO_EXTENSIONS.includes(ext)) return 'video'
  if (PHOTO_EXTENSIONS.includes(ext)) return 'photo'
  return null
}

export function formatCounts(photos: number, videos: number): string {
  const p = `${photos} photo${photos === 1 ? '' : 's'}`
  const v = `${videos} video${videos === 1 ? '' : 's'}`
  return `${p} • ${v}`
}
