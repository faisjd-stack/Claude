const NOMINATIM_ENDPOINT = "https://nominatim.openstreetmap.org/search";
const MIN_REQUEST_GAP_MS = 1100; // Nominatim usage policy: max 1 request/second

let lastRequestAt = 0;

async function throttle() {
  const wait = lastRequestAt + MIN_REQUEST_GAP_MS - Date.now();
  if (wait > 0) {
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
  lastRequestAt = Date.now();
}

export interface Coordinates {
  lat: number;
  lng: number;
}

/**
 * Geocodes a free-form address via OpenStreetMap's Nominatim search API.
 * Returns null if the address can't be resolved. Nominatim's usage policy
 * caps this at ~1 request/second and requires an identifying User-Agent —
 * both are handled here. For any real production volume, swap this for a
 * paid geocoder (Google/Mapbox) instead.
 */
export async function geocodeAddress(query: string): Promise<Coordinates | null> {
  await throttle();

  const url = new URL(NOMINATIM_ENDPOINT);
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", "us");

  const userAgent =
    process.env.NOMINATIM_USER_AGENT ??
    "NeighborhoodSourdoughApp/1.0 (set NOMINATIM_USER_AGENT to your contact info)";

  const response = await fetch(url, {
    headers: { "User-Agent": userAgent, Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Geocoding request failed with status ${response.status}`);
  }

  const results = (await response.json()) as Array<{ lat: string; lon: string }>;
  const first = results[0];
  if (!first) return null;

  return { lat: parseFloat(first.lat), lng: parseFloat(first.lon) };
}
