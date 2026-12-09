import { useEffect, useRef } from 'react'
import { FiMapPin } from 'react-icons/fi'
import { latLngBounds, type Layer } from 'leaflet'
import { HeatLayer } from 'leaflet.heat'
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import type { AdminMapPoint } from '../../api/types'
import {
  formatDateTime,
  markerColor,
  prettifyLabel,
} from '../../data/analysis'
import { useAdminLocation } from '../../hooks/useAdminLocation'

type HeatmapCardProps = {
  points: AdminMapPoint[]
  locatedVideos: number
  unlocatedVideos: number
}

const heatGradient = {
  0.2: '#8daa79',
  0.45: '#ecd07a',
  0.7: '#de8b4a',
  0.95: '#b42318',
}

const densityLegend = [
  { label: 'Low', detail: 'Sparse findings', color: heatGradient[0.2] },
  { label: 'Moderate', detail: 'Clustered findings', color: heatGradient[0.45] },
  { label: 'High', detail: 'Dense findings', color: heatGradient[0.7] },
  { label: 'Critical', detail: 'Highest density', color: heatGradient[0.95] },
]

function heatWeight(findingsCount: number): number {
  return Math.min(1, 0.18 + findingsCount * 0.14)
}

export function HeatmapCard({
  points,
  locatedVideos,
  unlocatedVideos,
}: HeatmapCardProps) {
  const adminLocation = useAdminLocation()
  const hasAdminLocation =
    adminLocation.status === 'available' &&
    adminLocation.latitude !== null &&
    adminLocation.longitude !== null

  return (
    <section className="admin-card heatmap" aria-labelledby="heatmap-title">
      <header className="admin-card__header">
        <div>
          <h2 id="heatmap-title">Video location map</h2>
          <p>
            Heat areas show finding density in this period; dots mark individual
            videos. Select a dot to see its latest finding.
          </p>
        </div>
        <span className="admin-badge admin-badge--neutral">
          {locatedVideos} mapped
        </span>
      </header>

      <div className="heatmap__canvas">
        <MapContainer
          className="heatmap__map"
          center={[12.8797, 121.774]}
          zoom={6}
          scrollWheelZoom={false}
          attributionControl
        >
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
            attribution="Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors"
          />

          <FitToPoints points={points} enabled={!hasAdminLocation} />
          <FocusOnAdminLocation location={adminLocation} />
          <HeatLayerOverlay points={points} />

          {points.map((point) => (
            <CircleMarker
              key={point.videoId}
              center={[point.latitude, point.longitude]}
              radius={3.5 + Math.min(point.findingsCount, 6) * 0.4}
              pathOptions={{
                color: '#ffffff',
                weight: 1.5,
                fillColor: markerColor(point.findingsCount),
                fillOpacity: 0.9,
              }}
            >
              <Tooltip direction="top" offset={[0, -4]} opacity={1}>
                <strong>{point.farmerName}</strong>
                <br />
                {point.findingsCount > 0
                  ? `${point.findingsCount} findings · ${prettifyLabel(point.topCondition)}`
                  : point.status === 'completed'
                    ? 'No findings'
                    : 'Analysis not completed'}
                <br />
                {formatDateTime(point.createdAt)}
              </Tooltip>
            </CircleMarker>
          ))}
        </MapContainer>

        {points.length === 0 ? (
          <div className="heatmap__empty">
            <strong>No geotagged videos yet</strong>
            <p>
              Videos without a location still count in the finding percentages
              below.
            </p>
          </div>
        ) : null}

        <LocationBanner location={adminLocation} />
      </div>

      <div className="heatmap__legend" aria-label="Heatmap legend">
        <div className="heatmap__legend-head">
          <span>Finding density</span>
          <span>
            {unlocatedVideos > 0
              ? `${unlocatedVideos} videos without location are included in percentages below`
              : 'Areas grow where nearby findings overlap'}
          </span>
        </div>
        <ul>
          {densityLegend.map((item) => (
            <li key={item.label}>
              <span
                className="heatmap__swatch"
                style={{ background: item.color }}
                aria-hidden="true"
              />
              <span className="heatmap__legend-label">
                <strong>{item.label}</strong>
                <small>{item.detail}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function LocationBanner({
  location,
}: {
  location: ReturnType<typeof useAdminLocation>
}) {
  const coordinates =
    location.latitude !== null && location.longitude !== null
      ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
      : null

  const title =
    location.status === 'available'
      ? (location.city ?? coordinates ?? 'City not identified')
      : location.status === 'requesting'
        ? 'Finding your city…'
        : location.status === 'denied'
          ? 'Location blocked'
          : location.status === 'unsupported'
            ? 'Location unsupported'
            : 'Location unavailable'

  const detail =
    location.status === 'available'
      ? location.city
        ? (location.region ?? 'Map centered near this city.')
        : 'City not identified; showing coordinates.'
      : (location.detail ?? 'Waiting for browser permission.')

  return (
    <div
      className={`heatmap__city heatmap__city--${location.status}`}
      role="status"
      aria-live="polite"
    >
      <span className="heatmap__city-icon" aria-hidden="true">
        <FiMapPin />
      </span>
      <span className="heatmap__city-copy">
        <strong>{title}</strong>
        <small>{detail}</small>
      </span>
      {location.status === 'denied' ||
      location.status === 'unavailable' ? (
        <button
          type="button"
          className="heatmap__city-retry"
          onClick={location.retry}
        >
          Retry
        </button>
      ) : null}
    </div>
  )
}

function HeatLayerOverlay({ points }: { points: AdminMapPoint[] }) {
  const map = useMap()

  useEffect(() => {
    const weightedPoints = points
      .filter((point) => point.findingsCount > 0)
      .map(
        (point): [number, number, number] => [
          point.latitude,
          point.longitude,
          heatWeight(point.findingsCount),
        ],
      )

    if (weightedPoints.length === 0) {
      return
    }

    if (!map.getPane('heatmapPane')) {
      const pane = map.createPane('heatmapPane')
      pane.style.zIndex = '350'
      pane.style.pointerEvents = 'none'
    }

    const layer = new HeatLayer(weightedPoints, {
      pane: 'heatmapPane',
      radius: 36,
      blur: 24,
      minOpacity: 0.16,
      max: 1,
      maxZoom: 14,
      gradient: heatGradient,
    }) as unknown as Layer

    map.addLayer(layer)

    return () => {
      map.removeLayer(layer)
    }
  }, [map, points])

  return null
}

function FocusOnAdminLocation({
  location,
}: {
  location: ReturnType<typeof useAdminLocation>
}) {
  const map = useMap()
  const focusedRef = useRef(false)

  useEffect(() => {
    if (
      focusedRef.current ||
      location.status !== 'available' ||
      location.latitude === null ||
      location.longitude === null
    ) {
      return
    }

    focusedRef.current = true
    map.flyTo([location.latitude, location.longitude], 11, {
      duration: 1.1,
    })
  }, [location.latitude, location.longitude, location.status, map])

  return null
}

function FitToPoints({
  points,
  enabled,
}: {
  points: AdminMapPoint[]
  enabled: boolean
}) {
  const map = useMap()
  const coordinatesKey = JSON.stringify(
    points.map((point) => [point.latitude, point.longitude]),
  )

  useEffect(() => {
    if (!enabled) {
      return
    }

    const coordinates = JSON.parse(coordinatesKey) as [number, number][]

    if (coordinates.length === 0) {
      return
    }

    const bounds = latLngBounds(coordinates)

    map.fitBounds(bounds.pad(0.2), { maxZoom: 14 })
  }, [coordinatesKey, enabled, map])

  return null
}
