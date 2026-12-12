import { useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Cafe, UserData } from '../domain/types';

const icon = (cls: string) => L.divIcon({ className: '', html: `<div class="pin ${cls}"><span>☕</span></div>`, iconSize: [34, 42], iconAnchor: [17, 40] });
const icons = { normal: icon(''), fav: icon('fav'), wish: icon('wish'), sel: icon('sel') };

function Fly({ cafe, active }: { cafe?: Cafe; active: boolean }) {
  const map = useMap();
  useEffect(() => {
    if (!active) return; // skrytá mapa (mobil, záložka Seznam) má nulovou velikost
    map.invalidateSize();
    if (cafe) map.flyTo([cafe.lat, cafe.lng], Math.max(map.getZoom(), 15), { duration: 0.5 });
  }, [cafe, map, active]);
  return null;
}

export function MapView({ cafes, user, selectedId, onSelect, active }: {
  active: boolean; cafes: Cafe[]; user: UserData; selectedId?: string; onSelect: (id: string) => void;
}) {
  return (
    <MapContainer center={[49.1951, 16.6068]} zoom={14} zoomControl={false} className="map">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {cafes.map((c) => {
        const u = user[c.id];
        const i = c.id === selectedId ? icons.sel : u?.favorite ? icons.fav : u?.wishlist ? icons.wish : icons.normal;
        return <Marker key={c.id} position={[c.lat, c.lng]} icon={i} title={c.name} eventHandlers={{ click: () => onSelect(c.id) }} />;
      })}
      <Fly active={active} cafe={cafes.find((c) => c.id === selectedId)} />
    </MapContainer>
  );
}
