import type { Place } from "@/domain/types";
import { DEMO_PLACES } from "./seed";

export interface Position {
  lat: number;
  lng: number;
  /** "device" when geolocation answered; "fallback" when denied/unavailable. */
  source?: "device" | "fallback";
}

export interface LocationService {
  getCurrentPosition(): Promise<Position>;
  /** Human label for a coordinate, e.g. "Student Union". */
  reverseLabel(lat: number, lng: number): Promise<string>;
  /** Calls back with known places within `radiusMeters`; returns an unsubscribe. */
  watchNearby(callback: (places: Place[]) => void, radiusMeters?: number): () => void;
}

/** Where the demo pretends you are when geolocation is unavailable or denied. */
export const DEMO_POSITION: Position = {
  lat: DEMO_PLACES.studentUnion.lat,
  lng: DEMO_PLACES.studentUnion.lng,
  source: "fallback",
};

const KNOWN_PLACES: Place[] = Object.values(DEMO_PLACES);

export function distanceMeters(a: Position, b: Position): number {
  const R = 6371e3;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Uses navigator.geolocation when the user allows it, otherwise falls back to
 * the demo campus position so the app always has somewhere to point at.
 */
export class BrowserLocationService implements LocationService {
  async getCurrentPosition(): Promise<Position> {
    if (typeof navigator === "undefined" || !navigator.geolocation) return DEMO_POSITION;
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, source: "device" }),
        // MOCK: permission denied or unavailable → pretend we're at the Student Union.
        () => resolve(DEMO_POSITION),
        { timeout: 5000, maximumAge: 60_000 },
      );
    });
  }

  async reverseLabel(lat: number, lng: number): Promise<string> {
    // MOCK: no geocoder; return the nearest known demo place instead.
    return nearestPlace({ lat, lng }).label;
  }

  watchNearby(callback: (places: Place[]) => void, radiusMeters = 400): () => void {
    let cancelled = false;
    const tick = async () => {
      const here = await this.getCurrentPosition();
      if (cancelled) return;
      callback(placesWithin(here, radiusMeters));
    };
    void tick();
    // MOCK: polls instead of using geolocation.watchPosition so the demo
    // behaves the same whether or not permission was granted.
    const timer = setInterval(tick, 30_000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }
}

export function nearestPlace(pos: Position): Place {
  return KNOWN_PLACES.reduce((best, p) =>
    distanceMeters(pos, p as Position) < distanceMeters(pos, best as Position) ? p : best,
  );
}

export function placesWithin(pos: Position, radiusMeters: number): Place[] {
  return KNOWN_PLACES.filter((p) => distanceMeters(pos, p as Position) <= radiusMeters);
}
