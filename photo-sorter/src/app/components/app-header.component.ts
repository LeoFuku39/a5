import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonButtons, IonButton } from '@ionic/angular/standalone';

// Reused on every page.
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ title }}</ion-title>
        <ion-buttons slot="end">
          <ion-button routerLink="/gallery" [attr.aria-current]="title === 'Contact sheet' ? 'page' : null">Photos</ion-button>
          <ion-button routerLink="/places" [attr.aria-current]="title === 'Places' ? 'page' : null">Places</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>`,
})
export class AppHeaderComponent {
  @Input() title = '';
}