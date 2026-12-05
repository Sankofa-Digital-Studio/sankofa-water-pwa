/**
 * Matjhabeng Water PWA — $0 Google Maps Dispatch Links, Embeds & Free FCM Alert Helper
 * Keeps PostGIS 15m geofence check deterministic on Supabase and avoids paid WhatsApp spikes.
 */

export const MAPS_ESSENTIALS_FREE_MONTHLY_CAP = 10_000;

export function buildCrewDispatchDirectionsUrl(params: {
  latitude: number;
  longitude: number;
  origin?: string;
}): string {
  const { latitude, longitude, origin } = params;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error("Valid GPS latitude and longitude are required");
  }
  const query = new URLSearchParams({
    api: "1",
    destination: `${latitude.toFixed(6)},${longitude.toFixed(6)}`,
    travelmode: "driving",
  });
  if (origin?.trim()) query.set("origin", origin.trim());
  return `https://www.google.com/maps/dir/?${query.toString()}`;
}

/** Unlimited $0 Google Maps Embed API URL for municipal incident triage views. */
export function buildIncidentEmbedMapUrl(params: {
  embedApiKey: string;
  latitude: number;
  longitude: number;
  zoom?: number;
}): string {
  const key = params.embedApiKey.trim();
  if (!key) throw new Error("Maps Embed API key is required");
  const q = new URLSearchParams({
    key,
    center: `${params.latitude.toFixed(6)},${params.longitude.toFixed(6)}`,
    zoom: String(params.zoom ?? 16),
  });
  return `https://www.google.com/maps/embed/v1/view?${q.toString()}`;
}

/** Hard 90% monthly stopper so Essentials SKUs never cross the 10,000 free monthly cap. */
export function createMapsEssentialsGuard(safetyCap = 9_000, store = new Map<string, number>()) {
  const limit = Math.min(Math.max(1, safetyCap), MAPS_ESSENTIALS_FREE_MONTHLY_CAP);
  const keyFor = (d = new Date()) => `maps-essentials:${d.toISOString().slice(0, 7)}`;
  return {
    limit,
    consume(units = 1, date = new Date()) {
      const k = keyFor(date);
      const used = store.get(k) ?? 0;
      if (used + units > limit) {
        return { allowed: false, used, remaining: Math.max(0, limit - used) };
      }
      store.set(k, used + units);
      return { allowed: true, used: used + units, remaining: limit - (used + units) };
    },
  };
}

/** Builds a $0 Firebase Cloud Messaging alert payload (used before paid WhatsApp escalation). */
export function buildWaterIncidentFcmPayload(params: {
  ticketId: string;
  ward: string;
  severity: "watch" | "critical";
}): { title: string; body: string; data: Record<string, string> } {
  return {
    title: params.severity === "critical" ? `CRITICAL Pipe Burst — Ward ${params.ward}` : `Water Alert — Ward ${params.ward}`,
    body: `Ticket ${params.ticketId}: Open field PWA for 15m geofenced inspection.`,
    data: {
      ticketId: params.ticketId,
      ward: params.ward,
      severity: params.severity,
      channel: "fcm-free-spark",
    },
  };
}
