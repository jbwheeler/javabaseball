import { Routes } from '@angular/router';
import { MapComponent } from './features/map/map.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: MapComponent },
  {
    path: 'scores',
    loadComponent: () => import('./features/scores/scores.component').then(m => m.ScoresComponent)
  },
  {
    path: 'standings',
    loadComponent: () => import('./features/standings/standings.component').then(m => m.StandingsComponent)
  },
  {
    path: 'stats',
    loadComponent: () => import('./features/stats/stats.component').then(m => m.StatsComponent)
  },
  {
    path: 'odds',
    loadComponent: () => import('./features/odds/odds.component').then(m => m.OddsComponent)
  },
  {
    path: 'teams',
    loadComponent: () => import('./features/teams/teams.component').then(m => m.TeamsComponent)
  },
  {
    path: 'teams/:teamId',
    loadComponent: () => import('./features/teams/team-detail/team-detail.component').then(m => m.TeamDetailComponent)
  },
  {
    path: 'trips',
    canActivate: [authGuard],
    loadComponent: () => import('./features/trips/trips.component').then(m => m.TripsComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },
  { path: '**', redirectTo: '' }
];
