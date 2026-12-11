import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '@clerk/react'

type AdminDataState<T> = {
  data: T | null
  loading: boolean
  error: string | null
  reload: () => void
  reset: () => void
}

/**
 * Load one admin resource with the current Clerk token. The caller memoizes
 * `load`, so query changes (page, filters, search) naturally trigger a reload.
 * Pass `resetKey` for filters that must never leave stale rows on screen (for
 * example the dashboard date range); realtime refreshes keep the current rows.
 */
export function useAdminData<T>(
  load: (token: string) => Promise<T>,
  resetKey?: unknown,
): AdminDataState<T> {
  const { getToken } = useAuth()
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const resetKeyRef = useRef(resetKey)

  const reload = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadKey((value) => value + 1)
  }, [])

  /** Clear the current result and start a fresh request for the active query. */
  const reset = useCallback(() => {
    setData(null)
    setLoading(true)
    setError(null)
    setReloadKey((value) => value + 1)
  }, [])

  useEffect(() => {
    let cancelled = false

    const run = async () => {
      try {
        const token = await getToken()

        if (cancelled) {
          return
        }

        if (!token) {
          throw new Error('Your session expired. Sign in again.')
        }

        if (resetKeyRef.current !== resetKey) {
          resetKeyRef.current = resetKey
          setData(null)
        }

        setLoading(true)
        setError(null)

        const result = await load(token)

        if (!cancelled) {
          setData(result)
          setError(null)
        }
      } catch (reason) {
        if (!cancelled) {
          setError(
            reason instanceof Error
              ? reason.message
              : 'The request could not be completed.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void run()

    return () => {
      cancelled = true
    }
  }, [getToken, load, reloadKey, resetKey])

  return { data, loading, error, reload, reset }
}
