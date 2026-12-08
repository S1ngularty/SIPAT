import { useEffect } from 'react'
import { FiMapPin, FiNavigation } from 'react-icons/fi'
import { latLngBounds } from 'leaflet'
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

const legend = [
  { label: 'No finding', detail: '0 findings', color: markerColor(0) },
  { label: 'Low', detail: '1 finding', color: markerColor(1) },
  { label: 'Moderate', detail: '2–3 findings', color: markerColor(2) },
  { label: 'High', detail: '4+ findings', color: markerColor(4) },
]

export function HeatmapCard({
  points,
  locatedVideos,
  unlocatedVideos,
}: HeatmapCardProps) {
  const adminLocation = useAdminLocation()

  return (
    <section className="admin-card heatmap" aria-labelledby="heatmap-title">
      <header className="admin-card__header">
        <div>
          <h2 id="heatmap-title">Video location map</h2>
          <p>
            Each point is a farmer video from this period with capture
            coordinates. Select a point to see its latest finding.
          </p>
        </div>
        <span className="admin-badge admin-badge--neutral">
          {locatedVideos} mapped
        </span>
      </header>

      <div className="heatmap__canvas">
        <MapContainer
          className="heatmap__map"
          center={[15.486, 120.973]}
          zoom={12}
          scrollWheelZoom={false}
          attributionControl
        >
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
            attribution="Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors"
          />

          <FitToPoints points={points} />

          {points.map((point) => (
            <CircleMarker
              key={point.videoId}
              center={[point.latitude, point.longitude]}
              radius={6 + Math.min(point.findingsCount, 6) * 1.5}
              pathOptions={{
                color: '#ffffff',
                weight: 2,
                fillColor: markerColor(point.findingsCount),
                fillOpacity: 0.85,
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

          {adminLocation.status === 'available' &&
          adminLocation.latitude !== null &&
          adminLocation.longitude !== null ? (
            <CircleMarker
              center={[adminLocation.latitude, adminLocation.longitude]}
              radius={7}
              pathOptions={{
                color: '#ffffff',
                weight: 3,
                fillColor: '#175cd3',
                fillOpacity: 1,
              }}
            >
              <Tooltip direction="top" offset={[0, -4]} opacity={1}>
                <strong>Your location</strong>
              </Tooltip>
            </CircleMarker>
          ) : null}
        </MapContainer>

        <div className="heatmap__pin" aria-hidden="true">
          <FiMapPin />
          Cabanatuan City
        </div>

        {points.length === 0 ? (
          <div className="heatmap__empty">
            <strong>No geotagged videos yet</strong>
            <p>
              Videos without a location still count in the finding percentages
              below.
            </p>
          </div>
        ) : null}

        <AdminLocationBanner location={adminLocation} />
      </div>

      <div className="heatmap__legend" aria-label="Heatmap legend">
        <div className="heatmap__legend-head">
          <span>Finding density</span>
          <span>
            {unlocatedVideos > 0
              ? `${unlocatedVideos} videos without location are included in percentages below`
              : 'All videos have a location'}
          </span>
        </div>
        <ul>
          {legend.map((item) => (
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

function AdminLocationBanner({
  location,
}: {
  location: ReturnType<typeof useAdminLocation>
}) {
  const title =
    location.status === 'available'
      ? 'Your location'
      : location.status === 'requesting'
        ? 'Locating you…'
        : location.status === 'denied'
          ? 'Location blocked'
          : location.status === 'unsupported'
            ? 'Location unsupported'
            : 'Location unavailable'

  const detail =
    location.status === 'available' &&
    location.latitude !== null &&
    location.longitude !== null
      ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}${
          location.accuracy !== null
            ? ` · ±${Math.round(location.accuracy)} m`
            : ''
        }`
      : (location.detail ?? 'Waiting for browser permission.')

  return (
    <div
      className={`heatmap__admin-location heatmap__admin-location--${location.status}`}
      role="status"
      aria-live="polite"
    >
      <span className="heatmap__admin-location-icon" aria-hidden="true">
        <FiNavigation />
      </span>
      <span className="heatmap__admin-location-copy">
        <strong>{title}</strong>
        <small>{detail}</small>
      </span>
      {location.status === 'denied' ||
      location.status === 'unavailable' ? (
        <button
          type="button"
          className="heatmap__admin-location-retry"
          onClick={location.retry}
        >
          Retry
        </button>
      ) : null}
    </div>
  )
}

function FitToPoints({ points }: { points: AdminMapPoint[] }) {
  const map = useMap()
  const coordinatesKey = JSON.stringify(
    points.map((point) => [point.latitude, point.longitude]),
  )

  useEffect(() => {
    const coordinates = JSON.parse(coordinatesKey) as [number, number][]

    if (coordinates.length === 0) {
      return
    }

    const bounds = latLngBounds(coordinates)

    map.fitBounds(bounds.pad(0.2), { maxZoom: 14 })
  }, [coordinatesKey, map])

  return null
}
