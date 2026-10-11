"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import { initials, paletteIndex } from "@/components/Avatar";
import type { PlacePin } from "@/domain/places";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const AVATAR_COLORS = [
  ["#C9E4F7", "#0B3B5E"],
  ["#F7D6D6", "#5E1B1B"],
  ["#E2D9F5", "#2F1B5E"],
  ["#D6F0D9", "#14461B"],
  ["#FBE5C8", "#5E3A0B"],
];

/** A teal count bubble for groups, the person's pastel initials for one. */
function pinIcon(pin: PlacePin, selected: boolean) {
  const single = pin.people.length === 1;
  const [bg, fg] = single ? AVATAR_COLORS[paletteIndex(pin.people[0].name)] : ["#0B7A6B", "#FFFFFF"];
  const label = single ? initials(pin.people[0].name) : String(pin.people.length);
  const size = single ? 44 : 48;
  const style = [
    `width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:${fg}`,
    "display:flex;align-items:center;justify-content:center",
    `font:700 ${single ? 15 : 18}px 'Bricolage Grotesque',sans-serif`,
    "border:4px solid #fff;box-shadow:0 6px 16px -4px rgba(17,24,39,.35)",
    selected ? "outline:3px solid #0B7A6B;outline-offset:2px" : "",
  ].join(";");
  const names = pin.people.map((p) => p.name).join(", ");
  return L.divIcon({
    className: "recall-pin",
    iconSize: [size + 8, size + 8],
    iconAnchor: [(size + 8) / 2, (size + 8) / 2],
    // Leaflet gives the marker element role="button" and the title below;
    // the inner label tells screen readers who is at the pin.
    html: `<div role="img" aria-label="${escapeHtml(`${pin.label}: ${names}`)}" style="${style}">${label}</div>`,
  });
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Moves the map whenever `center` changes (locate-me, place selection). */
function Recenter({ center, zoom }: { center: [number, number]; zoom?: number }) {
  const map = useMap();
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (reduceMotion) map.setView(center, zoom ?? map.getZoom(), { animate: false });
    else map.flyTo(center, zoom ?? map.getZoom(), { duration: 0.6 });
  }, [map, center, zoom, reduceMotion]);
  return null;
}

export default function MapView({
  pins,
  center,
  selectedKey,
  onSelect,
}: {
  pins: PlacePin[];
  center: [number, number];
  selectedKey: string | null;
  onSelect: (key: string | null) => void;
}) {
  // Icons are rebuilt only when the pins or the selection change, not on
  // every keystroke in the search box.
  const icons = useMemo(
    () => new Map(pins.map((pin) => [pin.key, pinIcon(pin, pin.key === selectedKey)])),
    [pins, selectedKey],
  );
  return (
    <MapContainer
      center={center}
      zoom={16}
      zoomControl={false}
      attributionControl
      className="h-full w-full"
      style={{ background: "#E6EAF1" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Recenter center={center} />
      {pins.map((pin) => (
        <Marker
          key={pin.key}
          position={[pin.lat, pin.lng]}
          icon={icons.get(pin.key)}
          keyboard
          title={`${pin.label}: ${pin.people.length} ${pin.people.length === 1 ? "person" : "people"}`}
          eventHandlers={{ click: () => onSelect(pin.key === selectedKey ? null : pin.key) }}
        />
      ))}
    </MapContainer>
  );
}
