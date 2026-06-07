import { useCallback, useEffect, useState } from 'react'

type Status = 'loading' | 'success' | 'error'

/**
 * Simulates an async load (latency + occasional/forced error) so every screen
 * can demonstrate loading / empty / error states over mock data.
 */
export function useAsync<T>(
  getter: () => T,
  deps: unknown[] = [],
  opts: { forceError?: boolean; minDelay?: number } = {},
) {
  const [status, setStatus] = useState<Status>('loading')
  const [reloadKey, setReloadKey] = useState(0)

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  useEffect(() => {
    let active = true
    setStatus('loading')
    const ms = opts.minDelay ?? 400 + Math.floor(Math.random() * 400)
    const id = setTimeout(() => {
      if (!active) return
      setStatus(opts.forceError ? 'error' : 'success')
    }, ms)
    return () => {
      active = false
      clearTimeout(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey, ...deps])

  // Always read fresh data from the getter on each render once loaded.
  const data = getter()

  return {
    status,
    isLoading: status === 'loading',
    isError: status === 'error',
    data,
    reload,
  }
}
