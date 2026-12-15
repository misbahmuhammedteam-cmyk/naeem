export const MAKKAH = {
  lat: 21.4225,
  lon: 39.8262,
};

export const NORTH_POLE = {
  lat: 90,
  lon: 0,
};

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const EARTH_RADIUS_KM = 6371;

export function toRad(deg: number): number {
  return deg * DEG;
}

export function toDeg(rad: number): number {
  return rad * RAD;
}

export function normalizeBearing(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/**
 * Great-circle initial bearing (Qibla) from (lat1, lon1) to (lat2, lon2)
 */
export function computeGreatCircleBearing(
  lat1: number,
  lon1: number,
  lat2 = MAKKAH.lat,
  lon2 = MAKKAH.lon
): number {
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δλ = toRad(lon2 - lon1);
  const y = Math.sin(Δλ);
  const x = Math.cos(φ1) * Math.tan(φ2) - Math.sin(φ1) * Math.cos(Δλ);
  return normalizeBearing(toDeg(Math.atan2(y, x)));
}

/**
 * Flat Mercator straight-line (rhumb / loxodrome) bearing
 * Used to contrast why flat maps mislead travelers!
 */
export function computeFlatMapBearing(
  lat1: number,
  lon1: number,
  lat2 = MAKKAH.lat,
  lon2 = MAKKAH.lon
): number {
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  let Δλ = toRad(lon2 - lon1);
  if (Math.abs(Δλ) > Math.PI) {
    Δλ = Δλ > 0 ? -(2 * Math.PI - Δλ) : 2 * Math.PI + Δλ;
  }
  const Δψ = Math.log(
    Math.tan(Math.PI / 4 + φ2 / 2) / Math.tan(Math.PI / 4 + φ1 / 2)
  );
  return normalizeBearing(toDeg(Math.atan2(Δλ, Δψ)));
}

/**
 * Angular distance in degrees between two coordinates
 */
export function computeAngularDistanceDeg(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δλ = toRad(lon2 - lon1);
  const cosC =
    Math.sin(φ1) * Math.sin(φ2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return toDeg(Math.acos(Math.max(-1, Math.min(1, cosC))));
}

/**
 * Great-circle surface distance in kilometers
 */
export function computeDistanceKm(
  lat1: number,
  lon1: number,
  lat2 = MAKKAH.lat,
  lon2 = MAKKAH.lon
): number {
  return toRad(computeAngularDistanceDeg(lat1, lon1, lat2, lon2)) * EARTH_RADIUS_KM;
}

/**
 * Full spherical triangle breakdown: North Pole (N), Makkah (M), Observer (P)
 */
export interface SphericalTriangleData {
  sidePoleToPlace: number;   // b = 90 - lat1
  sidePoleToMakkah: number;  // a = 90 - latM
  sidePlaceToMakkah: number; // c
  angleAtPole: number;       // |Δλ|
  angleAtPlace: number;      // Interior angle at observer (0..180)
  angleAtMakkah: number;     // Interior angle at Makkah (0..180)
  angleSum: number;          // Always > 180° on a sphere!
  sphericalExcess: number;   // angleSum - 180
  qiblaBearing: number;      // Compass bearing (0..360)
  flatBearing: number;       // Mercator straight-line bearing
  distanceKm: number;
}

export function solveQiblaTriangle(lat1: number, lon1: number): SphericalTriangleData {
  const sidePoleToPlace = 90 - lat1;
  const sidePoleToMakkah = 90 - MAKKAH.lat;
  const sidePlaceToMakkah = computeAngularDistanceDeg(lat1, lon1, MAKKAH.lat, MAKKAH.lon);

  let dLon = Math.abs(lon1 - MAKKAH.lon) % 360;
  if (dLon > 180) dLon = 360 - dLon;
  const angleAtPole = dLon;

  const qiblaBearing = computeGreatCircleBearing(lat1, lon1);
  const flatBearing = computeFlatMapBearing(lat1, lon1);

  // Law of cosines for angles inside spherical triangle
  const sinA = Math.sin(toRad(sidePoleToMakkah));
  const sinB = Math.sin(toRad(sidePoleToPlace));
  const sinC = Math.sin(toRad(sidePlaceToMakkah));
  const cosA = Math.cos(toRad(sidePoleToMakkah));
  const cosB = Math.cos(toRad(sidePoleToPlace));
  const cosC = Math.cos(toRad(sidePlaceToMakkah));

  const denomPlace = sinB * sinC;
  const angleAtPlace =
    Math.abs(denomPlace) < 1e-6
      ? 0
      : toDeg(Math.acos(Math.max(-1, Math.min(1, (cosA - cosB * cosC) / denomPlace))));

  const denomMakkah = sinA * sinC;
  const angleAtMakkah =
    Math.abs(denomMakkah) < 1e-6
      ? 0
      : toDeg(Math.acos(Math.max(-1, Math.min(1, (cosB - cosA * cosC) / denomMakkah))));

  const angleSum = angleAtPole + angleAtPlace + angleAtMakkah;
  const sphericalExcess = Math.max(0, angleSum - 180);

  return {
    sidePoleToPlace,
    sidePoleToMakkah,
    sidePlaceToMakkah,
    angleAtPole,
    angleAtPlace,
    angleAtMakkah,
    angleSum,
    sphericalExcess,
    qiblaBearing,
    flatBearing,
    distanceKm: toRad(sidePlaceToMakkah) * EARTH_RADIUS_KM,
  };
}

/**
 * Interpolate great-circle path between two lat/lon coordinates
 */
export function interpolateGreatCircle(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  steps = 48
): Array<{ lat: number; lon: number }> {
  const φ1 = toRad(lat1);
  const λ1 = toRad(lon1);
  const φ2 = toRad(lat2);
  const λ2 = toRad(lon2);

  const p1 = [Math.cos(φ1) * Math.cos(λ1), Math.cos(φ1) * Math.sin(λ1), Math.sin(φ1)];
  const p2 = [Math.cos(φ2) * Math.cos(λ2), Math.cos(φ2) * Math.sin(λ2), Math.sin(φ2)];

  const dot = Math.max(-1, Math.min(1, p1[0] * p2[0] + p1[1] * p2[1] + p1[2] * p2[2]));
  const omega = Math.acos(dot);

  if (omega < 1e-5) {
    return [{ lat: lat1, lon: lon1 }, { lat: lat2, lon: lon2 }];
  }

  const sinOmega = Math.sin(omega);
  const pts: Array<{ lat: number; lon: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = Math.sin((1 - t) * omega) / sinOmega;
    const b = Math.sin(t * omega) / sinOmega;
    const x = a * p1[0] + b * p2[0];
    const y = a * p1[1] + b * p2[1];
    const z = a * p1[2] + b * p2[2];
    const lat = toDeg(Math.atan2(z, Math.sqrt(x * x + y * y)));
    const lon = toDeg(Math.atan2(y, x));
    pts.push({ lat, lon });
  }
  return pts;
}

export function bearingToCardinal(bearing: number): string {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const idx = Math.round(normalizeBearing(bearing) / 22.5) % 16;
  return dirs[idx];
}

/**
 * Simple orthographic 3D projection to 2D canvas coordinates
 */
export function projectOrtho(
  lat: number,
  lon: number,
  centerLat: number,
  centerLon: number,
  radius: number,
  cx: number,
  cy: number
): { x: number; y: number; visible: boolean; z: number } {
  const φ = toRad(lat);
  const λ = toRad(lon);
  const φ0 = toRad(centerLat);
  const λ0 = toRad(centerLon);

  const cosC = Math.sin(φ0) * Math.sin(φ) + Math.cos(φ0) * Math.cos(φ) * Math.cos(λ - λ0);
  const x = cx + radius * Math.cos(φ) * Math.sin(λ - λ0);
  const y = cy - radius * (Math.cos(φ0) * Math.sin(φ) - Math.sin(φ0) * Math.cos(φ) * Math.cos(λ - λ0));
  return { x, y, visible: cosC >= 0, z: cosC };
}
