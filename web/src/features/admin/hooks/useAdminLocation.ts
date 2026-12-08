import { useCallback, useEffect, useRef, useState } from 'react'

export type AdminLocationStatus =
  | 'requesting'
  | 'available'
  | 'denied'
  | 'unavailable'
  | 'unsupported'

type AdminLocationState = {
  status: AdminLocationStatus
  latitude: number | null
  longitude: number | null
  accuracy: number | null
  detail: string | null
}

const initialState: AdminLocationState = {
  status: 'requesting',
  latitude: null,
  longitude: null,
  accuracy: null,
  detail: null,
}

function locationErrorMessage(code: number): {
  status: AdminLocationStatus
  detail: string
} {
  if (code === 1) {
    return {
      status: 'denied',
      detail: 'Allow location access in your browser to show your position.',
    }
  }

  if (code === 3) {
    return {
      status: 'unavailable',
      detail: 'The location request timed out. Try again.',
    }
  }

  return {
    status: 'unavailable',
    detail: 'Your browser could not determine a location.',
  }
}

/**
 * Watch the city admin's browser location for as long as the dashboard is
 * mounted. The browser owns the permission prompt; denial and unsupported
 * browsers are shown as safe, non-blocking states.
 */
export function useAdminLocation() {
  const supported =
    typeof navigator !== 'undefined' && 'geolocation' in navigator
  const watchIdRef = useRef<number | null>(null)
  const [state, setState] = useState<AdminLocationState>(
    supported
      ? initialState
      : {
          status: 'unsupported',
          latitude: null,
          longitude: null,
          accuracy: null,
          detail: 'This browser cannot share a location.',
        },
  )

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null && supported) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
  }, [supported])

  const beginWatching = useCallback(() => {
    if (!supported || watchIdRef.current !== null) {
      return
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        setState({
          status: 'available',
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          detail: null,
        })
      },
      (error) => {
        const failure = locationErrorMessage(error.code)

        setState({
          status: failure.status,
          latitude: null,
          longitude: null,
          accuracy: null,
          detail: failure.detail,
        })
      },
      {
        enableHighAccuracy: true,
        maximumAge: 30_000,
        timeout: 15_000,
      },
    )
  }, [supported])

  const retry = useCallback(() => {
    if (!supported) {
      setState({
        status: 'unsupported',
        latitude: null,
        longitude: null,
        accuracy: null,
        detail: 'This browser cannot share a location.',
      })
      return
    }

    stopWatching()
    setState((current) => ({
      ...current,
      status: 'requesting',
      detail: null,
    }))
    beginWatching()
  }, [beginWatching, stopWatching, supported])

  useEffect(() => {
    beginWatching()

    return stopWatching
  }, [beginWatching, stopWatching])

  return {
    ...state,
    retry,
  }
}
