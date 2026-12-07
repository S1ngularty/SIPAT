import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'

type AdminDataState<T> = {
  data: T | null
  loading: boolean
  error: string | null
  reload: () => void
}

/**
 * Load one admin resource with the current Clerk token. The caller memoizes
 * `load`, so query changes (page, filters, search) naturally trigger a reload.
 */
export function useAdminData<T>(
  load: (token: string) => Promise<T>,
): AdminDataState<T> {
  const { getToken } = useAuth()
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const reload = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadKey((value) => value + 1)
  }, [])

  useEffect(() => {
    let cancelled = false

    getToken()
      .then((token) => {
        if (!token) {
          throw new Error('Your session expired. Sign in again.')
        }

        return load(token)
      })
      .then((result) => {
        if (!cancelled) {
          setData(result)
          setError(null)
        }
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setError(
            reason instanceof Error
              ? reason.message
              : 'The request could not be completed.',
          )
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [getToken, load, reloadKey])

  return { data, loading, error, reload }
}
