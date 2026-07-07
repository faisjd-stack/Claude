import { geocodeAddress, Coordinates } from "./geocode";

export const DELIVERY_ORIGIN_QUERY =
  process.env.DELIVERY_ORIGIN_QUERY ?? "Custer Creek Farms, Frisco, TX";

export const DELIVERY_RADIUS_MILES = Number(process.env.DELIVERY_RADIUS_MILES ?? "1");

const EARTH_RADIUS_MILES = 3958.8;

let cachedOrigin: Promise<Coordinates | null> | null = null;

/** Geocodes DELIVERY_ORIGIN_QUERY once per process and caches the result. */
function getOriginCoordinates(): Promise<Coordinates | null> {
  if (!cachedOrigin) {
    cachedOrigin = geocodeAddress(DELIVERY_ORIGIN_QUERY);
  }
  return cachedOrigin;
}

function haversineMiles(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(h));
}

/** Distance in miles from the delivery origin to the given coordinates, or null if either is unknown. */
export async function distanceFromOriginMiles(
  coordinates: Coordinates | null
): Promise<number | null> {
  if (!coordinates) return null;
  const origin = await getOriginCoordinates();
  if (!origin) return null;
  return haversineMiles(origin, coordinates);
}

export interface DeliveryZoneCheck {
  coordinates: Coordinates | null;
  distanceMiles: number | null;
  withinZone: boolean;
}

/**
 * Geocodes the given address and measures its distance from the delivery
 * origin. Returns withinZone: false (with null distance) if either address
 * can't be geocoded, so callers fall back to manual review.
 */
export async function checkDeliveryZone(address: string): Promise<DeliveryZoneCheck> {
  const [origin, coordinates] = await Promise.all([
    getOriginCoordinates(),
    geocodeAddress(address),
  ]);

  if (!origin || !coordinates) {
    return { coordinates, distanceMiles: null, withinZone: false };
  }

  const distanceMiles = haversineMiles(origin, coordinates);
  return { coordinates, distanceMiles, withinZone: distanceMiles <= DELIVERY_RADIUS_MILES };
}
