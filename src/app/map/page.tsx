"use client";

import dynamic from "next/dynamic";
import { LocateFixed, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { BottomSheet } from "@/components/BottomSheet";
import { Chip } from "@/components/Chip";
import { PlaceSheet } from "@/components/map/PlaceSheet";
import { toast } from "@/components/Toast";
import { filterMapPeople, groupByPlace, interestOptions, type MapChip } from "@/domain/places";
import { usePeople } from "@/hooks";
import { services } from "@/services";
import { DEMO_POSITION } from "@/services/location";

// Leaflet touches `window` at import time, so the map only loads on the client.
const MapView = dynamic(() => import("@/components/map/MapView"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-[#E6EAF1]" aria-busy="true" />,
});

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function MapPage() {
  const { people, now, loaded } = usePeople();
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState<MapChip | null>("last-30");
  const [interest, setInterest] = useState<string>();
  const [pickInterest, setPickInterest] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [center, setCenter] = useState<[number, number]>([DEMO_POSITION.lat, DEMO_POSITION.lng]);
  const [locating, setLocating] = useState(false);

  const filtered = useMemo(
    () => filterMapPeople(people, { query, chip, interest }, now),
    [people, query, chip, interest, now],
  );
  const pins = useMemo(() => groupByPlace(filtered), [filtered]);
  const selectedPin = pins.find((p) => p.key === selected) ?? null;
  const interests = useMemo(() => interestOptions(people), [people]);

  // Centre on the user once if they allow it; the demo campus otherwise.
  // MOCK: falls back silently to the Student Union when permission is denied.
  useEffect(() => {
    let cancelled = false;
    void services.location.getCurrentPosition().then((pos) => {
      if (!cancelled && pos.source === "device") setCenter([pos.lat, pos.lng]);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const locateMe = async () => {
    setLocating(true);
    const pos = await services.location.getCurrentPosition();
    setCenter([pos.lat, pos.lng]);
    setLocating(false);
    if (pos.source === "fallback") toast("Location unavailable — showing the campus");
  };

  const choose = (next: MapChip) => {
    if (next === "interest") {
      setPickInterest(true);
      return;
    }
    setChip(chip === next ? null : next);
    setSelected(null);
  };

  const selectPin = (key: string | null) => {
    setSelected(key);
    const pin = pins.find((p) => p.key === key);
    if (pin) setCenter([pin.lat, pin.lng]);
  };

  return (
    <main className="relative flex-1" aria-busy={!loaded}>
      <div className="absolute inset-0">
        <MapView pins={pins} center={center} selectedKey={selected} onSelect={selectPin} />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] flex flex-col gap-3 p-4">
        <label className="pointer-events-auto relative block">
          <span className="sr-only">Search places or people</span>
          <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(null);
            }}
            placeholder="Search places or people"
            className="h-12 w-full rounded-full bg-card pl-12 pr-4 shadow-card ring-1 ring-line/60 text-base text-ink shadow-md placeholder:text-muted"
          />
        </label>
        <div className="pointer-events-auto -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          <Chip label="Last 30 days" active={chip === "last-30"} onClick={() => choose("last-30")} />
          <Chip label="Same day" active={chip === "same-day"} onClick={() => choose("same-day")} />
          <Chip
            label={chip === "interest" && interest ? `${cap(interest)}` : "By interest"}
            active={chip === "interest"}
            onClick={() => choose("interest")}
          />
          {chip === "interest" && (
            <button
              type="button"
              onClick={() => {
                setChip(null);
                setInterest(undefined);
              }}
              aria-label="Clear interest filter"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card ring-1 ring-line/70 shadow-card text-muted"
            >
              <X aria-hidden className="size-4" />
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={locateMe}
        disabled={locating}
        aria-label="Center on my location"
        className={`absolute right-4 z-[500] flex size-12 items-center justify-center rounded-full bg-card ring-1 ring-line/70 shadow-card text-brand shadow-md disabled:opacity-60 ${
          selectedPin ? "bottom-44" : "bottom-4"
        }`}
      >
        <LocateFixed aria-hidden className={`size-5 ${locating ? "animate-pulse" : ""}`} />
      </button>

      {loaded && pins.length === 0 && (
        <p className="absolute inset-x-4 top-36 z-[500] rounded-card bg-card/95 px-4 py-3 text-center text-sm text-muted shadow">
          No one matches these filters.
        </p>
      )}

      {selectedPin && <PlaceSheet pin={selectedPin} onClose={() => setSelected(null)} />}

      <BottomSheet open={pickInterest} title="Show people into…" onClose={() => setPickInterest(false)}>
        <ul className="flex flex-wrap gap-2">
          {interests.map((i) => (
            <li key={i}>
              <Chip
                label={cap(i)}
                active={chip === "interest" && interest === i}
                onClick={() => {
                  setInterest(i);
                  setChip("interest");
                  setSelected(null);
                  setPickInterest(false);
                }}
              />
            </li>
          ))}
        </ul>
      </BottomSheet>
    </main>
  );
}
