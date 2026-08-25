import * as THREE from 'three';

export const GLOBE_RADIUS = 2;

/**
 * Convert latitude/longitude to 3D Cartesian coordinates on a sphere,
 * directly matching the Three.js SphereGeometry UV mapping.
 *
 * For an equirectangular Earth texture (left=-180°, center=0°, right=+180°,
 * top=+90°N, bottom=-90°S), the Three.js SphereGeometry maps:
 *   u=0.5, v=0.5 (texture center, 0° lon, 0° lat) → vertex (R, 0, 0)
 *   u=0.75, v=0.5 (90°E, equator) → vertex (0, 0, -R)
 *   u=0, v=0.5 (-180°, equator) → vertex (-R, 0, 0)
 *   u=0.5, v=0 (0° lon, north pole) → vertex (0, R, 0)
 *
 * This formula produces positions that lie directly on the Three.js sphere
 * surface WITHOUT any group rotation. Everything that touches the globe
 * (markers, boundaries, camera) must use this same function.
 *
 *   phi   = latitude  in radians
 *   theta = longitude in radians
 *   x = R * cos(theta) * cos(phi)
 *   y = R * sin(phi)
 *   z = -R * sin(theta) * cos(phi)
 *
 * Convention (matching Three.js SphereGeometry default UV layout):
 *   - x-axis: lon=0 (prime meridian), lat=0
 *   - y-axis: lat=+90 (north pole)
 *   - z-axis: lon=-90 (90°W), lat=0
 */
export function latLonToVector3(
  lat: number,
  lon: number,
  radius: number
): THREE.Vector3 {
  const phi = (lat * Math.PI) / 180;
  const theta = (lon * Math.PI) / 180;
  const cosPhi = Math.cos(phi);
  const x = radius * Math.cos(theta) * cosPhi;
  const y = radius * Math.sin(phi);
  const z = -radius * Math.sin(theta) * cosPhi;
  return new THREE.Vector3(x, y, z);
}

/**
 * Compute camera position and look-at target for focusing on a geographic location.
 */
export function focusCameraOnLocation(
  lat: number,
  lon: number,
  radius: number
): { position: THREE.Vector3; target: THREE.Vector3 } {
  const surfacePoint = latLonToVector3(lat, lon, radius);
  const cameraDistance = radius * 2.8;
  const cameraPosition = latLonToVector3(lat, lon, cameraDistance);
  return { position: cameraPosition, target: surfacePoint.clone() };
}

/**
 * Validate that latitude and longitude are within valid ranges.
 */
export function validateCoordinates(
  lat: number,
  lon: number
): { valid: boolean; error?: string } {
  if (typeof lat !== 'number' || typeof lon !== 'number') {
    return { valid: false, error: 'lat/lon must be numbers' };
  }
  if (isNaN(lat) || isNaN(lon)) {
    return { valid: false, error: 'lat/lon must not be NaN' };
  }
  if (lat < -90 || lat > 90) {
    return { valid: false, error: `latitude ${lat} out of range [-90, 90]` };
  }
  if (lon < -180 || lon > 180) {
    return { valid: false, error: `longitude ${lon} out of range [-180, 180]` };
  }
  return { valid: true };
}
