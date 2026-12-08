import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Photo, placeKey } from '../photo.model';
import { PhotoStoreService } from '../services/photo-store.service';

// Reused in the gallery and on the places page.
@Component({
  selector: 'app-photo-card',
  standalone: true,
  imports: [DatePipe, DecimalPipe],
  template: `
    <figure class="frame">
      <img [src]="photo.dataUrl" [alt]="altText" loading="lazy" />
      <figcaption>
        <strong>{{ photo.takenAt | date: 'MMM d, y' }}</strong>
        <span class="meta">
          {{ photo.dateSource === 'exif' ? 'Camera date' : 'File date' }}
          @if (photo.lat != null) { · {{ place }} }
          @else { · no GPS }
          @if (km != null) { · {{ km | number: '1.0-0' }} km away }
        </span>
        <button type="button" (click)="remove.emit(photo.id)" [attr.aria-label]="'Remove ' + photo.name">Remove</button>
      </figcaption>
    </figure>`,
})
export class PhotoCardComponent {
  @Input({ required: true }) photo!: Photo;
  @Input() km: number | null = null;
  @Output() remove = new EventEmitter<string>();

  constructor(private store: PhotoStoreService) {}

  get place() {
    return this.store.placeName(placeKey(this.photo));
  }

  get altText() {
    const d = new Date(this.photo.takenAt).toLocaleDateString(undefined, { dateStyle: 'long' });
    return `Photo ${this.photo.name}, taken ${d}${this.photo.lat != null ? ', in ' + this.place : ''}`;
  }
}