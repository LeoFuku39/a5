import { Injectable, signal } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import exifr from 'exifr';
import { Photo } from '../photo.model';

const KEY = 'photos';

@Injectable({ providedIn: 'root' })
export class PhotoStoreService {
  readonly photos = signal<Photo[]>([]);
  private ready?: Promise<void>;

  constructor(private storage: Storage) {}

  /** Opens Ionic Storage from IndexedDB and loads saved photos. */
  load(): Promise<void> {
    return (this.ready ??= this.storage.create().then(async () => {
      this.photos.set((await this.storage.get(KEY)) ?? []);
    }));
  }

  /** Returns how many files were saved and unreadable files are skipped. */
  async addFiles(files: File[]): Promise<number> {
    await this.load();
    const added: Photo[] = [];
    for (const f of files) {
      if (!f.type.startsWith('image/')) continue;
      try { added.push(await this.toPhoto(f)); } catch { /* skip */ }
    }
    if (added.length) await this.save([...added, ...this.photos()]);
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

  private async toPhoto(f: File): Promise<Photo> {
    // Read EXIF from the original file then resizing through a canvas would strip it.
    let meta: any = {};
    try { meta = (await exifr.parse(f, { gps: true })) ?? {}; } catch { }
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