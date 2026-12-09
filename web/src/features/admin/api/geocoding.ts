export type ReverseGeocodeResult = {
  city: string | null
  region: string | null
}

type NominatimAddress = Record<string, string | undefined>

type NominatimResponse = {
  address?: NominatimAddress
}

function clean(value: string | undefined | null): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

/**
 * Resolve the city or municipality for a browser location.
 *
 * Nominatim is used because the map tiles are already external and there is no
 * API key to manage. The admin location hook throttles these requests, and the
 * caller falls back to raw coordinates when no city can be identified.
 */
export async function reverseGeocodeCity(
  latitude: number,
  longitude: number,
): Promise<ReverseGeocodeResult> {
  const params = new URLSearchParams({
    format: 'jsonv2',
    lat: String(latitude),
    lon: String(longitude),
    zoom: '10',
    addressdetails: '1',
    'accept-language': 'en',
  })

  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
    {
      headers: {
        Accept: 'application/json',
      },
    },
  )

  if (!response.ok) {
    throw new Error('Unable to identify the city for this location.')
  }

  const data = (await response.json()) as NominatimResponse
  const address = data.address ?? {}

  return {
    city:
      clean(address.city) ??
      clean(address.town) ??
      clean(address.municipality) ??
      null,
    region:
      clean(address.state) ??
      clean(address.region) ??
      clean(address.province) ??
      null,
  }
}
