import { useCallback, useEffect, useRef, useState } from 'react'
import { reverseGeocodeCity } from '../api/geocoding'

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
  city: string | null
  region: string | null
  detail: string | null
}

const initialState: AdminLocationState = {
  status: 'requesting',
  latitude: null,
  longitude: null,
  city: null,
  region: null,
  detail: null,
}

function locationErrorMessage(code: number): {
  status: AdminLocationStatus
  detail: string
} {
  if (code === 1) {
    return {
      status: 'denied',
      detail:
        'Allow location access in your browser to center the map near your city.',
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
 * mounted. The map uses the first usable position to center itself, while the
 * banner shows the resolved city or raw coordinates when reverse geocoding
 * cannot identify one.
 */
export function useAdminLocation() {
  const supported =
    typeof navigator !== 'undefined' &&
    typeof navigator.geolocation?.watchPosition === 'function'
  const watchIdRef = useRef<number | null>(null)
  const mountedRef = useRef(true)
  const cityRequestRef = useRef(0)
  const lastCityRequestRef = useRef<{
    latitude: number
    longitude: number
    at: number
  } | null>(null)
  const [state, setState] = useState<AdminLocationState>(
    supported
      ? initialState
      : {
          status: 'unsupported',
          latitude: null,
          longitude: null,
          city: null,
          region: null,
          detail: 'This browser cannot share a location.',
        },
  )

  const resolveCity = useCallback((latitude: number, longitude: number) => {
    const now = Date.now()
    const last = lastCityRequestRef.current

    if (
      last &&
      now - last.at < 30_000 &&
      Math.abs(last.latitude - latitude) < 0.02 &&
      Math.abs(last.longitude - longitude) < 0.02
    ) {
      return
    }

    lastCityRequestRef.current = { latitude, longitude, at: now }
    const requestId = cityRequestRef.current + 1
    cityRequestRef.current = requestId

    void reverseGeocodeCity(latitude, longitude)
      .then((result) => {
        if (!mountedRef.current || cityRequestRef.current !== requestId) {
          return
        }

        setState((current) => ({
          ...current,
          city: result.city,
          region: result.region,
        }))
      })
      .catch(() => {
        if (!mountedRef.current || cityRequestRef.current !== requestId) {
          return
        }

        setState((current) => ({
          ...current,
          city: null,
          region: null,
        }))
      })
  }, [])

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

    try {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords

          setState((current) => ({
            ...current,
            status: 'available',
            latitude,
            longitude,
            detail: null,
          }))
          resolveCity(latitude, longitude)
        },
        (error) => {
          const failure = locationErrorMessage(error.code)

          cityRequestRef.current += 1
          lastCityRequestRef.current = null
          setState({
            status: failure.status,
            latitude: null,
            longitude: null,
            city: null,
            region: null,
            detail: failure.detail,
          })
        },
        {
          enableHighAccuracy: true,
          maximumAge: 30_000,
          timeout: 15_000,
        },
      )
    } catch {
      queueMicrotask(() => {
        if (!mountedRef.current) {
          return
        }

        setState({
          status: 'unavailable',
          latitude: null,
          longitude: null,
          city: null,
          region: null,
          detail: 'This browser blocked location access.',
        })
      })
    }
  }, [resolveCity, supported])

  const retry = useCallback(() => {
    if (!supported) {
      setState({
        status: 'unsupported',
        latitude: null,
        longitude: null,
        city: null,
        region: null,
        detail: 'This browser cannot share a location.',
      })
      return
    }

    stopWatching()
    cityRequestRef.current += 1
    lastCityRequestRef.current = null
    setState({
      status: 'requesting',
      latitude: null,
      longitude: null,
      city: null,
      region: null,
      detail: null,
    })
    beginWatching()
  }, [beginWatching, stopWatching, supported])

  useEffect(() => {
    mountedRef.current = true
    beginWatching()

    return () => {
      mountedRef.current = false
      cityRequestRef.current += 1
      stopWatching()
    }
  }, [beginWatching, stopWatching])

  return {
    ...state,
    retry,
  }
}
