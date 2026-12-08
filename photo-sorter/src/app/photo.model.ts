export interface Photo {
  id: string;
  name: string;
  dataUrl: string;            // resized JPEG (max 1200px) to reduce storage usage
  takenAt: number;            // for ms epoch from EXIF or file date
  dateSource: 'exif' | 'file';
  lat?: number;
  lng?: number;
  addedAt: number;
}

export function placeKey(p: Photo): string {
  return p.lat == null || p.lng == null ? 'none' : `${p.lat.toFixed(1)},${p.lng.toFixed(1)}`;
}

export function placeLabel(key: string): string {
  if (key === 'none') return 'No location data';
  const [lat, lng] = key.split(',').map(Number);
  return `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(1)}°${lng >= 0 ? 'E' : 'W'}`;
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 +
    Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}