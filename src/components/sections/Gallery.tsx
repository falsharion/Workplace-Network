import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { formatCounts, type GalleryAlbumSummary } from '@/lib/gallery'

function AlbumCard({ album }: { album: GalleryAlbumSummary }) {
  return (
    <Link
      href={`/gallery/${album.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-shadow hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
    >
      <div className="relative aspect-[16/10] md:aspect-[4/3] bg-[#DEAEED] overflow-hidden">
        {album.coverUrl && (
          <Image
            src={album.coverUrl}
            alt={`${album.title} cover`}
            fill
            sizes="(min-width: 1024px) 240px, (min-width: 768px) 45vw, 85vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <div className="flex items-center justify-between gap-3 px-5 py-4 md:px-4 md:py-3.5">
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 text-lg md:text-[0.95rem]">
            {album.title}
          </p>
          <p className="mt-0.5 text-gray-500 text-sm md:text-xs">
            {formatCounts(album.photoCount, album.videoCount)}
          </p>
        </div>
        <ArrowRight
          size={18}
          className="flex-shrink-0 text-blue-600 transition-transform group-hover:translate-x-1"
          aria-hidden
        />
      </div>
    </Link>
  )
}

export function Gallery({ albums }: { albums: GalleryAlbumSummary[] }) {
  return (
    <section id="gallery" className="bg-white scroll-mt-20 py-12 sm:py-16 lg:py-20">
      <div className="max-w-5xl mx-auto px-7 sm:px-6 lg:px-8">
        {/* Header — md+ */}
        <div className="hidden md:block mb-6">
          <p className="text-blue-600 font-semibold text-lg tracking-wide">GALLERY</p>
          <h2 className="mt-1 text-3xl font-bold text-gray-900">Moments from our community</h2>
        </div>

        {/* Header — mobile */}
        <div className="md:hidden flex items-center gap-3 mb-6">
          <div className="flex h-28 w-28 flex-shrink-0 items-center justify-center rounded-full bg-[#14111F] ring-[6px] ring-white shadow-[0_4px_24px_rgba(0,0,0,0.12)]">
            <span className="font-serif text-white text-2xl">gallery</span>
          </div>
          <h2 className="text-gray-500 text-base leading-snug">
            Photos and videos from our community
          </h2>
        </div>
      </div>

      {/* Mobile: swipeable row (cards peek from the right) */}
      <div className="md:hidden flex gap-4 overflow-x-auto snap-x snap-mandatory px-7 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {albums.map((album) => (
          <div key={album.slug} className="w-[85%] flex-shrink-0 snap-start scroll-ml-7">
            <AlbumCard album={album} />
          </div>
        ))}
      </div>

      {/* md+: grid */}
      <div className="hidden md:grid max-w-5xl mx-auto px-6 lg:px-8 grid-cols-2 lg:grid-cols-4 gap-5">
        {albums.map((album) => (
          <AlbumCard key={album.slug} album={album} />
        ))}
      </div>
    </section>
  )
}
