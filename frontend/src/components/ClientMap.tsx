import { useEffect, useMemo } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface MapPoint {
  id: number;
  user: string | null;
  username: string | null;
  company: string | null;
  ip: string | null;
  lat: number;
  lng: number;
  created_at: string | null;
}

// Leaflet's default marker images break under Vite bundling; use a tiny inline
// SVG pin instead so no asset URL has to be resolved.
const pin = L.divIcon({
  className: "",
  html: '<svg width="18" height="26" viewBox="0 0 24 32" xmlns="http://www.w3.org/2000/svg"><path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20c0-6.6-5.4-12-12-12z" fill="currentColor"/><circle cx="12" cy="12" r="4.5" fill="#fff"/></svg>',
  iconSize: [18, 26],
  iconAnchor: [9, 26],
});

function FitBounds({ points }: { points: MapPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView([points[0]!.lat, points[0]!.lng], 12);
      return;
    }
    map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number])), { padding: [32, 32] });
  }, [map, points]);
  return null;
}

export function ClientMap({ markers, emptyLabel }: { markers: MapPoint[]; emptyLabel: string }) {
  const first = markers[0];
  const center = useMemo<[number, number]>(() => (first ? [first.lat, first.lng] : [-6.2, 106.816]), [first]);

  return (
    <div className="relative h-[460px] w-full">
      <MapContainer center={center} zoom={markers.length ? 11 : 5} className="h-full w-full" scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={markers} />
        {markers.map((m) => (
          <Marker key={m.id} position={[m.lat, m.lng]} icon={pin}>
            <Popup>
              <strong>{m.user ?? m.username ?? "—"}</strong>
              <br />
              {m.company ?? ""}
              <br />
              {m.ip ?? ""} · {m.created_at ?? ""}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      {markers.length === 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-8 flex justify-center">
          <p className="rounded-pill bg-black/70 px-4 py-2 text-xs text-white">{emptyLabel}</p>
        </div>
      )}
    </div>
  );
}
