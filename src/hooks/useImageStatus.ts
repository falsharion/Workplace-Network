import { useCallback, useState } from 'react'

/**
 * Tracks whether an <img> has loaded or failed, for skeleton/fallback UIs.
 * Status is stored per `src`, so a new src starts fresh without an effect
 * resetting state. The ref callback also catches images that finished
 * (e.g. from cache) before React attached onLoad.
 */
export function useImageStatus(src: string | null | undefined) {
  const [status, setStatus] = useState<{ src: string; state: 'loaded' | 'error' } | null>(null)

  const onLoad = useCallback(() => {
    if (src) setStatus({ src, state: 'loaded' })
  }, [src])

  const onError = useCallback(() => {
    if (src) setStatus({ src, state: 'error' })
  }, [src])

  const attach = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img?.complete || !src) return
      if (img.naturalWidth === 0) onError()
      else onLoad()
    },
    [src, onLoad, onError]
  )

  const current = status && status.src === src ? status.state : null
  return { loaded: current === 'loaded', errored: current === 'error', attach, onLoad, onError }
}
