import { Component, OnInit, computed, signal } from '@angular/core';
import { IonContent, IonSegment, IonSegmentButton, IonLabel } from '@ionic/angular/standalone';
import { AppHeaderComponent } from '../components/app-header.component';
import { PhotoCardComponent } from '../components/photo-card.component';
import { PhotoStoreService } from '../services/photo-store.service';
import { distanceKm, Photo } from '../photo.model';

type Sort = 'new' | 'old' | 'near';
type Filter = 'all' | 'geo' | 'nogeo';

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [IonContent, IonSegment, IonSegmentButton, IonLabel, AppHeaderComponent, PhotoCardComponent],
  template: `
    <app-header title="Contact sheet"></app-header>
    <ion-content class="ion-padding">
      <div class="toolbar">
        <input #file type="file" accept="image/*" multiple hidden (change)="onFiles($event)" />
        <button type="button" class="primary" (click)="file.click()">Add photos</button>
        @if (store.photos().length) {
          <button type="button" (click)="clearAll()">Clear all</button>
        }
      </div>

      <p class="sr-only" aria-live="polite">{{ status() }}</p>
      @if (status()) { <p class="note" aria-hidden="true">{{ status() }}</p> }

      <div class="controls">
        <ion-segment [value]="sort()" (ionChange)="setSort($any($event.detail.value))" aria-label="Sort photos">
          <ion-segment-button value="new"><ion-label>Newest</ion-label></ion-segment-button>
          <ion-segment-button value="old"><ion-label>Oldest</ion-label></ion-segment-button>
          <ion-segment-button value="near"><ion-label>Nearest me</ion-label></ion-segment-button>
        </ion-segment>
        <ion-segment [value]="filter()" (ionChange)="filter.set($any($event.detail.value))" aria-label="Filter photos">
          <ion-segment-button value="all"><ion-label>All</ion-label></ion-segment-button>
          <ion-segment-button value="geo"><ion-label>Has location</ion-label></ion-segment-button>
          <ion-segment-button value="nogeo"><ion-label>No location</ion-label></ion-segment-button>
        </ion-segment>
      </div>

      @if (!store.photos().length) {
        <p class="empty">No photos yet. Add some and they're saved on this device, sorted by when and where they were taken.</p>
      } @else if (!view().length) {
        <p class="empty">No photos match this filter.</p>
      }

      <div class="grid">
        @for (p of view(); track p.id) {
          <app-photo-card [photo]="p" [km]="kmFor(p)" (remove)="remove($event)"></app-photo-card>
        }
      </div>
    </ion-content>`,
})
export class GalleryPage implements OnInit {
  sort = signal<Sort>('new');
  filter = signal<Filter>('all');
  here = signal<{ lat: number; lng: number } | null>(null);
  status = signal('');

  view = computed(() => {
    let list: Photo[] = this.store.photos();
    const f = this.filter();
    if (f === 'geo') list = list.filter(p => p.lat != null);
    if (f === 'nogeo') list = list.filter(p => p.lat == null);
    const arr = [...list];
    const s = this.sort(), h = this.here();
    if (s === 'new') arr.sort((a, b) => b.takenAt - a.takenAt);
    else if (s === 'old') arr.sort((a, b) => a.takenAt - b.takenAt);
    else if (h) arr.sort((a, b) => (this.kmFor(a) ?? Infinity) - (this.kmFor(b) ?? Infinity));
    return arr;
  });

  constructor(public store: PhotoStoreService) {}

  ngOnInit() { this.store.load(); }

  kmFor(p: Photo): number | null {
    const h = this.here();
    return this.sort() === 'near' && h && p.lat != null ? distanceKm(h, { lat: p.lat, lng: p.lng! }) : null;
  }

  async onFiles(ev: Event) {
    const input = ev.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (!files.length) return;
    this.status.set(`Saving ${files.length} photo${files.length > 1 ? 's' : ''}…`);
    const n = await this.store.addFiles(files);
    const skipped = files.length - n;
    this.status.set(`Saved ${n} photo${n === 1 ? '' : 's'}.` + (skipped ? ` ${skipped} couldn't be read (try JPEG or PNG).` : ''));
  }

  setSort(s: Sort) {
    if (s === this.sort()) return;
    if (s !== 'near') { this.sort.set(s); return; }
    if (!navigator.geolocation) { this.status.set("This browser can't share your location."); return; }
    this.status.set('Finding your location…');
    navigator.geolocation.getCurrentPosition(
      pos => {
        this.here.set({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        this.sort.set('near');
        this.status.set('Sorted by distance from you. Photos without GPS are last.');
      },
      () => { this.sort.set('new'); this.status.set('Location permission was denied, so photos stay sorted newest first.'); }
    );
  }

  remove(id: string) { this.store.remove(id).then(() => this.status.set('Photo removed.')); }
  clearAll() { if (confirm('Remove all saved photos from this device?')) this.store.clear().then(() => this.status.set('All photos removed.')); }
}