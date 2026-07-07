import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard.component';

/**
 * CONCEPT: child routes for a lazy-loaded feature.
 * Loaded via `loadChildren` so this file + its components ship in a separate
 * JS chunk, only downloaded when the user visits /dashboard.
 */
export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    component: DashboardComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'overview' },
      {
        path: 'overview',
        loadComponent: () =>
          import('./dashboard-overview.component').then(
            (m) => m.DashboardOverviewComponent,
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./dashboard-settings.component').then(
            (m) => m.DashboardSettingsComponent,
          ),
      },
    ],
  },
];
