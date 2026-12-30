'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react'
import type { GalleryMedia, MediaType } from '@/lib/gallery'

const PAGE_SIZE = 12

type Filter = 'all' | MediaType

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

function VideoTile({ item }: { item: GalleryMedia }) {
  const [duration, setDuration] = useState<number | null>(null)
  return (
    <>
      {/* "#t=0.1" makes browsers paint the first frame as a thumbnail */}
      <video
        src={`${item.url}#t=0.1`}
        preload="metadata"
        muted
        playsInline
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm">
          <Play size={18} className="ml-0.5 fill-white text-white" aria-hidden />
        </span>
      </span>
      {duration !== null && Number.isFinite(duration) && (
        <span className="absolute bottom-2 right-2 rounded bg-black/60 px-1.5 py-0.5 text-[11px] font-medium text-white">
          {formatDuration(duration)}
        </span>
      )}
    </>
  )
}

function Lightbox({
  items,
  index,
  onClose,
  onMove,
}: {
  items: GalleryMedia[]
  index: number
  onClose: () => void
  onMove: (delta: number) => void
}) {
  const item = items[index]

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onMove(1)
      if (e.key === 'ArrowLeft') onMove(-1)
    }
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose, onMove])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Media viewer"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
        aria-label="Close"
      >
        <X size={22} />
      </button>
      {items.length > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); onMove(-1) }}
            className="absolute left-3 z-10 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Previous"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onMove(1) }}
            className="absolute right-3 z-10 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Next"
          >
            <ChevronRight size={24} />
          </button>
        </>
      )}
      <div className="relative h-[80vh] w-[90vw] max-w-5xl" onClick={(e) => e.stopPropagation()}>
        {item.type === 'video' ? (
          <video
            key={item.url}
            src={item.url}
            controls
            autoPlay
            playsInline
            className="h-full w-full object-contain"
          />
        ) : (
          <Image
            key={item.url}
            src={item.url}
            alt=""
            fill
            sizes="90vw"
            className="object-contain"
          />
        )}
      </div>
      <p className="absolute bottom-4 text-sm text-white/70">
        {index + 1} / {items.length}
      </p>
    </div>
  )
}

export function AlbumGrid({ media, title }: { media: GalleryMedia[]; title: string }) {
  const [filter, setFilter] = useState<Filter>('all')
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [open, setOpen] = useState<number | null>(null)

  const photos = media.filter((m) => m.type === 'photo').length
  const videos = media.length - photos
  // Tabs only help when an album has both kinds
  const tabs: { key: Filter; label: string; count: number }[] =
    photos && videos
      ? [
          { key: 'all', label: 'All', count: media.length },
          { key: 'photo', label: 'Photos', count: photos },
          { key: 'video', label: 'Videos', count: videos },
        ]
      : []

  const filtered = filter === 'all' ? media : media.filter((m) => m.type === filter)
  const shown = filtered.slice(0, visible)

  const close = useCallback(() => setOpen(null), [])
  const move = useCallback(
    (delta: number) =>
      setOpen((i) => (i === null ? i : (i + delta + filtered.length) % filtered.length)),
    [filtered.length]
  )

  return (
    <>
      {tabs.length > 0 && (
        <div role="tablist" className="mt-6 flex gap-6 border-b border-gray-200">
          {tabs.map((tab) => {
            const active = filter === tab.key
            return (
              <button
                key={tab.key}
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(tab.key)
                  setVisible(PAGE_SIZE)
                }}
                className={`-mb-px border-b-2 pb-2.5 text-sm transition-colors ${
                  active
                    ? 'border-blue-600 text-blue-600 font-medium'
                    : 'border-transparent text-gray-500 hover:text-gray-900'
                }`}
              >
                {tab.label} <span className="ml-0.5 text-xs text-gray-400">{tab.count}</span>
              </button>
            )
          })}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="py-16 text-center text-gray-500">
          No {filter === 'video' ? 'videos' : 'photos'} in this album yet.
        </p>
      ) : (
        <div
          className={`${tabs.length ? 'mt-5' : 'mt-6'} grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 sm:gap-4`}
        >
          {shown.map((item, i) => (
            <button
              key={item.url}
              onClick={() => setOpen(i)}
              className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
              aria-label={`Open ${item.type} ${i + 1} from ${title}`}
            >
              {item.type === 'video' ? (
                <VideoTile item={item} />
              ) : (
                <Image
                  src={item.url}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 220px, (min-width: 768px) 33vw, 50vw"
                  className="object-cover transition-transform duration-500 hover:scale-105"
                />
              )}
            </button>
          ))}
        </div>
      )}

      {visible < filtered.length && (
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="rounded-lg border border-gray-200 px-5 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Load more
          </button>
        </div>
      )}

      {open !== null && filtered[open] && (
        <Lightbox items={filtered} index={open} onClose={close} onMove={move} />
      )}
    </>
  )
}
