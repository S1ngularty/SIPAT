import { FiMapPin } from 'react-icons/fi'
import {
  Circle,
  CircleMarker,
  MapContainer,
  TileLayer,
  Tooltip,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import {
  heatColors,
  hotspots,
  severityLabels,
  severityRanges,
  type Severity,
} from '../../data/dashboard'

const severityOrder: Severity[] = ['low', 'moderate', 'high', 'critical']

export function HeatmapCard() {
  return (
    <section className="admin-card heatmap" aria-labelledby="heatmap-title">
      <header className="admin-card__header">
        <div>
          <h2 id="heatmap-title">Pest &amp; disease heatmap</h2>
          <p>Report density by barangay, last 7 days</p>
        </div>
        <span className="admin-badge admin-badge--neutral">Demo data</span>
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

          {hotspots.map((spot) => (
            <Circle
              key={spot.id}
              center={[spot.lat, spot.lng]}
              radius={380 + spot.reports * 22}
              pathOptions={{
                stroke: false,
                fillColor: heatColors[spot.severity],
                fillOpacity: 0.42,
              }}
            >
              <Tooltip direction="top" offset={[0, -2]} opacity={1}>
                <strong>{spot.name}</strong>
                <br />
                {spot.reports} reports · {spot.problem}
              </Tooltip>
            </Circle>
          ))}

          {hotspots.map((spot) => (
            <CircleMarker
              key={`${spot.id}-center`}
              center={[spot.lat, spot.lng]}
              radius={4}
              pathOptions={{
                color: '#ffffff',
                weight: 2,
                fillColor: heatColors[spot.severity],
                fillOpacity: 1,
              }}
            >
              <Tooltip direction="top" offset={[0, -4]} opacity={1}>
                {spot.name}: {spot.reports} reports
              </Tooltip>
            </CircleMarker>
          ))}
        </MapContainer>

        <div className="heatmap__pin" aria-hidden="true">
          <FiMapPin />
          Cabanatuan City
        </div>
      </div>

      <div className="heatmap__legend" aria-label="Heatmap legend">
        <div className="heatmap__legend-head">
          <span>Report density</span>
          <span>Higher intensity = more reports</span>
        </div>
        <ul>
          {severityOrder.map((severity) => (
            <li key={severity}>
              <span
                className="heatmap__swatch"
                style={{ background: heatColors[severity] }}
                aria-hidden="true"
              />
              <span className="heatmap__legend-label">
                <strong>{severityLabels[severity]}</strong>
                <small>{severityRanges[severity]}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
