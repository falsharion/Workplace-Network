import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { AlbumGrid } from '@/components/AlbumGrid'
import { GALLERY_ALBUMS, formatCounts } from '@/lib/gallery'
import { getGalleryAlbum } from '@/lib/gallery.server'

export const revalidate = 300

interface Props {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return GALLERY_ALBUMS.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const album = GALLERY_ALBUMS.find((a) => a.slug === slug)
  return { title: album ? `${album.title} — Gallery | Workplace Network` : 'Gallery' }
}

export default async function GalleryAlbumPage({ params }: Props) {
  const { slug } = await params
  const album = await getGalleryAlbum(slug)
  if (!album) notFound()

  return (
    <>
      <Navbar />
      <main className="bg-white">
        <div className="max-w-5xl lg:max-w-4xl mx-auto px-6 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-12 sm:pb-20">
          <Link
            href="/#gallery"
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-4"
          >
            <ArrowLeft size={16} aria-hidden /> Gallery
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{album.title}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {formatCounts(album.photoCount, album.videoCount)} {album.tagline}
          </p>

          <AlbumGrid media={album.media} title={album.title} />
        </div>
      </main>
      <Footer />
    </>
  )
}
