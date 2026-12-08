import { Component, OnInit, computed } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';
import { AppHeaderComponent } from '../components/app-header.component';
import { PhotoCardComponent } from '../components/photo-card.component';
import { PhotoStoreService } from '../services/photo-store.service';
import { Photo, placeKey, placeLabel } from '../photo.model';

@Component({
  selector: 'app-places',
  standalone: true,
  imports: [IonContent, AppHeaderComponent, PhotoCardComponent],
  template: `
    <app-header title="Places"></app-header>
    <ion-content class="ion-padding">
      <p class="note">Photos are grouped into roughly 10 km squares using their GPS tags, newest first within each place.</p>
      @if (!groups().length) { <p class="empty">Add photos on the Photos page to see them grouped by place.</p> }
      @for (g of groups(); track g.key) {
        <section [attr.aria-labelledby]="'h-' + g.key">
          <h2 [id]="'h-' + g.key">{{ g.label }} <span class="count">{{ g.photos.length }}</span></h2>
          <div class="grid">
            @for (p of g.photos; track p.id) {
              <app-photo-card [photo]="p" (remove)="store.remove($event)"></app-photo-card>
            }
          </div>
        </section>
      }
    </ion-content>`,
})
export class PlacesPage implements OnInit {
  groups = computed(() => {
    const map = new Map<string, Photo[]>();
    for (const p of this.store.photos()) {
      const k = placeKey(p);
      map.set(k, [...(map.get(k) ?? []), p]);
    }
    return [...map.entries()]
      .map(([key, photos]) => ({ key, label: placeLabel(key), photos: photos.sort((a, b) => b.takenAt - a.takenAt) }))
      .sort((a, b) => (a.key === 'none' ? 1 : b.key === 'none' ? -1 : b.photos.length - a.photos.length));
  });

  constructor(public store: PhotoStoreService) {}
  ngOnInit() { this.store.load(); }
}