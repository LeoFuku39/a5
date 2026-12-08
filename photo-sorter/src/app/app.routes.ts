import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'gallery', pathMatch: 'full' },
  { path: 'gallery', loadComponent: () => import('./pages/gallery.page').then(m => m.GalleryPage) },
  { path: 'places', loadComponent: () => import('./pages/places.page').then(m => m.PlacesPage) },
];