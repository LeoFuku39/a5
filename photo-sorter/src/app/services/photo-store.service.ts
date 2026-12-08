import { Injectable, signal } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import exifr from 'exifr';
import { Photo, placeKey, placeLabel } from '../photo.model';

const KEY = 'photos';
const NAMES_KEY = 'placeNames';

@Injectable({ providedIn: 'root' })
export class PhotoStoreService {
  readonly photos = signal<Photo[]>([]);
  readonly placeNames = signal<Record<string, string>>({});
  private ready?: Promise<void>;
  private looking = new Set<string>();

  constructor(private storage: Storage) {}

  /** Opens Ionic Storage (IndexedDB) once and loads saved photos and cached place names. */
  load(): Promise<void> {
    return (this.ready ??= this.storage.create().then(async () => {
      this.photos.set((await this.storage.get(KEY)) ?? []);
      this.placeNames.set((await this.storage.get(NAMES_KEY)) ?? {});
      this.resolvePlaces();
    }));
  }

  /** Readable name for a place key, or its coordinates until the name has been looked up. */
  placeName(key: string): string {
    return this.placeNames()[key] ?? placeLabel(key);
  }

  /** Returns how many files were saved; unreadable files (e.g. HEIC in some browsers) are skipped. */
  async addFiles(files: File[]): Promise<number> {
    await this.load();
    const added: Photo[] = [];
    for (const f of files) {
      if (!f.type.startsWith('image/')) continue;
      try { added.push(await this.toPhoto(f)); } catch { /* skip */ }
    }
    if (added.length) {
      await this.save([...added, ...this.photos()]);
      this.resolvePlaces();
    }
    return added.length;
  }

  async remove(id: string) {
    await this.load();
    await this.save(this.photos().filter(p => p.id !== id));
  }

  async clear() {
    await this.load();
    await this.save([]);
  }

  private async save(all: Photo[]) {
    await this.storage.set(KEY, all);
    this.photos.set(all);
  }

  /** Looks up a name once per ~10 km area (public API), one request at a time, and caches it. */
  private async resolvePlaces() {
    for (const p of this.photos()) {
      const key = placeKey(p);
      if (key === 'none' || this.placeNames()[key] || this.looking.has(key)) continue;
      this.looking.add(key);
      try {
        const res = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${p.lat}&longitude=${p.lng}&localityLanguage=en`
        );
        if (!res.ok) throw new Error('lookup failed');
        const d = await res.json();
        const parts = [d.city || d.locality, d.principalSubdivision, d.countryName].filter(Boolean);
        const name = [...new Set(parts)].join(', ');
        if (name) {
          const updated = { ...this.placeNames(), [key]: name };
          this.placeNames.set(updated);
          await this.storage.set(NAMES_KEY, updated);
        }
      } catch {
        /* offline or rate limited: keep showing coordinates, retry next time the app loads */
      } finally {
        this.looking.delete(key);
      }
    }
  }

  private async toPhoto(f: File): Promise<Photo> {
    // Read EXIF from the original file; resizing through a canvas would strip it.
    let meta: any = {};
    try { meta = (await exifr.parse(f, { gps: true })) ?? {}; } catch { /* no EXIF */ }
    const exifDate: Date | undefined = meta.DateTimeOriginal ?? meta.CreateDate;
    const hasGps = typeof meta.latitude === 'number' && typeof meta.longitude === 'number';
    return {
      id: crypto.randomUUID(),
      name: f.name,
      dataUrl: await this.shrink(f),
      takenAt: exifDate ? exifDate.getTime() : f.lastModified,
      dateSource: exifDate ? 'exif' : 'file',
      lat: hasGps ? meta.latitude : undefined,
      lng: hasGps ? meta.longitude : undefined,
      addedAt: Date.now(),
    };
  }

  private async shrink(f: File): Promise<string> {
    const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' });
    const s = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * s);
    c.height = Math.round(bmp.height * s);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8);
  }
}