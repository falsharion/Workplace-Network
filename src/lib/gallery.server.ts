import 'server-only'
import { createAdminClient } from '@/lib/supabase'
import {
  GALLERY_ALBUMS,
  mediaTypeFromName,
  type GalleryAlbum,
  type GalleryAlbumMeta,
  type GalleryAlbumSummary,
  type GalleryMedia,
} from '@/lib/gallery'

/** Public Supabase Storage bucket holding one folder per album. */
const BUCKET = 'gallery'

// Photos already in /public, used until the Supabase bucket has files.
const FALLBACK_MEDIA: Record<string, GalleryMedia[]> = {
  'physical-conference': [
    'Heroimages/WPN-20.jpg',
    'Heroimages/WPN-29.jpg',
    'Heroimages/WPN-30.jpg',
    'Heroimages/WPN-32.jpg',
    'Heroimages/WPN-62.jpg',
    'Heroimages/WPN-67.jpg',
    'Heroimages/WPN-75.jpg',
    'Heroimages/WPN-80.jpg',
    'Heroimages/WPN-94.jpg',
    'Heroimages/WPN-110.jpg',
    'Heroimages/WPN-122.jpg',
    'Heroimages/WPN-150.jpg',
    'Heroimages/WPN-152.jpg',
  ].map(photo),
  'virtual-conference': ['feauture.jpg', 'WPN-9.jpg'].map(photo),
  'worship-session': [
    'Gallery3.jpg',
    'Heroimages/Hero1.jpg',
    'Heroimages/Hero5.jpg',
    'Heroimages/Hero6.jpg',
  ].map(photo),
  hangout: ['WPN-62.jpg', 'Heroimages/feautures.jpg'].map(photo),
}
FALLBACK_MEDIA['physical-conference'].splice(1, 0, {
  type: 'video',
  url: '/assets/DDK.MOV',
  name: 'DDK.MOV',
})

function photo(path: string): GalleryMedia {
  return { type: 'photo', url: `/assets/${path}`, name: path }
}

function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project')
  )
}

/**
 * Lists every photo/video in `gallery/<slug>/`. Files are sorted by name,
 * so prefix them (01-, 02-…) to control order. A file whose name starts
 * with `cover` becomes the album cover. Returns null on error / empty.
 */
async function listFromStorage(slug: string): Promise<GalleryMedia[] | null> {
  const supabase = createAdminClient()
  const storage = supabase.storage.from(BUCKET)
  const { data, error } = await storage.list(slug, {
    limit: 1000,
    sortBy: { column: 'name', order: 'asc' },
  })
  if (error) {
    console.error(`gallery list failed for "${slug}":`, error.message)
    return null
  }

  const media: GalleryMedia[] = []
  for (const file of data ?? []) {
    const type = mediaTypeFromName(file.name)
    if (!type) continue // skips sub-folders and placeholder files
    media.push({
      type,
      name: file.name,
      url: storage.getPublicUrl(`${slug}/${file.name}`).data.publicUrl,
    })
  }
  return media.length ? media : null
}

async function getMedia(slug: string): Promise<GalleryMedia[]> {
  if (isSupabaseConfigured()) {
    const media = await listFromStorage(slug)
    if (media) return media
  }
  return FALLBACK_MEDIA[slug] ?? []
}

function summarise(meta: GalleryAlbumMeta, media: GalleryMedia[]): GalleryAlbumSummary {
  const photos = media.filter((m) => m.type === 'photo')
  const cover =
    photos.find((m) => m.name.toLowerCase().startsWith('cover')) ?? photos[0] ?? null
  return {
    ...meta,
    coverUrl: cover?.url ?? null,
    photoCount: photos.length,
    videoCount: media.length - photos.length,
  }
}

export async function getGalleryAlbums(): Promise<GalleryAlbumSummary[]> {
  return Promise.all(
    GALLERY_ALBUMS.map(async (meta) => summarise(meta, await getMedia(meta.slug)))
  )
}

export async function getGalleryAlbum(slug: string): Promise<GalleryAlbum | null> {
  const meta = GALLERY_ALBUMS.find((a) => a.slug === slug)
  if (!meta) return null
  const media = await getMedia(slug)
  return { ...summarise(meta, media), media }
}
