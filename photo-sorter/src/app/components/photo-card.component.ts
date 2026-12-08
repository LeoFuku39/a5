import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Photo } from '../photo.model';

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
          @if (photo.lat != null) { · {{ photo.lat | number: '1.3-3' }}, {{ photo.lng | number: '1.3-3' }} }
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

  get altText() {
    const d = new Date(this.photo.takenAt).toLocaleDateString(undefined, { dateStyle: 'long' });
    return `Photo ${this.photo.name}, taken ${d}${this.photo.lat != null ? ', with GPS location' : ''}`;
  }
}