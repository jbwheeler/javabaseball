import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CdkDrag, CdkDropList, CdkDragHandle, CdkDragDrop, CdkDragPreview, CdkDragPlaceholder, moveItemInArray } from '@angular/cdk/drag-drop';
import { TripService, TripStop } from '../../core/services/trip.service';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { teamPrimaryColor } from '../../core/utils/team-colors';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DevNotesComponent } from '../../shared/components/dev-notes/dev-notes.component';
import { DevNote } from '../../shared/components/dev-notes/dev-notes.model';

@Component({
  selector: 'app-trips',
  standalone: true,
  imports: [
    RouterLink,
    CdkDrag, CdkDropList, CdkDragHandle, CdkDragPreview, CdkDragPlaceholder,
    MatButtonModule, MatCheckboxModule, MatIconModule, MatProgressSpinnerModule,
    DevNotesComponent
  ],
  templateUrl: './trips.component.html',
  styleUrl: './trips.component.scss'
})
export class TripsComponent implements OnInit {
  readonly tripService = inject(TripService);
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);

  readonly devNotes: DevNote[] = [
    { tech: 'java', concept: '@Transactional', explanation: 'saveTrip clears old stops and writes new ones atomically. If anything fails mid-save, the entire operation rolls back — no partial data.' },
    { tech: 'java', concept: 'orphanRemoval = true', explanation: 'Removing a TripStop from the Trip\'s stops list automatically deletes its database row. Without this, cleared stops would linger in the DB forever.' },
    { tech: 'java', concept: '@AuthenticationPrincipal', explanation: 'Spring injects the logged-in AppUser directly into the controller method from the SecurityContext — no manual token parsing in the controller.' },
    { tech: 'java', concept: 'CascadeType.ALL', explanation: 'Save/delete operations on a Trip cascade to all its TripStops automatically. Saving the parent saves all children in one transaction.' },
    { tech: 'angular', concept: 'CDK Drag & Drop', explanation: 'CdkDropList and CdkDrag handle all drag interaction. The (cdkDropListDropped) event gives us previous and current index — one moveStop() call reorders the signal.' },
    { tech: 'angular', concept: 'CanActivateFn guard', explanation: 'authGuard runs before this route renders. If no JWT token exists in localStorage, it returns a UrlTree redirecting to /login — the router handles the redirect.' },
    { tech: 'angular', concept: 'OnInit lifecycle', explanation: 'ngOnInit checks if the user is logged in and auto-loads their trip from the backend. Runs once after the component is fully initialized.' },
  ];

  readonly optimizing = signal(false);
  readonly optimized = signal(false);
  readonly cloudSaving = signal(false);
  readonly cloudLoading = signal(false);
  readonly cloudMsg = signal('');

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
      this.loadFromCloud();
    }
  }

  drop(event: CdkDragDrop<TripStop[]>): void {
    this.tripService.moveStop(event.previousIndex, event.currentIndex);
  }

  toggleVisited(venueId: number): void {
    this.tripService.toggleVisited(venueId);
  }

  removeStop(venueId: number): void {
    this.tripService.removeStop(venueId);
  }

  clearAll(): void {
    this.tripService.clear();
  }

  updateName(value: string): void {
    this.tripService.tripName.set(value);
  }

  optimizeRoute(): void {
    if (this.tripService.count() < 3) return;
    this.optimizing.set(true);
    const stops = this.tripService.stops().map(s => ({ venueId: s.venueId, lat: s.lat, lng: s.lng }));
    this.api.optimizeRoute(stops).subscribe({
      next: (orderedIds) => {
        this.tripService.reorderByIds(orderedIds);
        this.optimizing.set(false);
        this.optimized.set(true);
        setTimeout(() => this.optimized.set(false), 3000);
      },
      error: () => this.optimizing.set(false)
    });
  }

  loadFromCloud(): void {
    this.cloudLoading.set(true);
    this.api.getMyTrip().subscribe({
      next: (trip) => {
        if (trip && trip.stops.length > 0) {
          this.tripService.tripName.set(trip.name);
          this.tripService.stops.set(trip.stops.map(s => ({
            venueId: s.venueId,
            venueName: s.venueName,
            teamName: s.teamName,
            teamAbbr: s.teamAbbr,
            city: s.city,
            state: s.state,
            lat: s.lat,
            lng: s.lng,
            primaryColor: teamPrimaryColor(s.teamAbbr),
            secondaryColor: '#ffffff',
            stopOrder: s.stopOrder,
            visited: s.visited,
          })));
          this.cloudMsg.set('Trip loaded from cloud.');
          setTimeout(() => this.cloudMsg.set(''), 3000);
        }
        this.cloudLoading.set(false);
      },
      error: () => this.cloudLoading.set(false)
    });
  }

  saveToCloud(): void {
    this.cloudSaving.set(true);
    const stops = this.tripService.stops().map(s => ({
      venueId: s.venueId,
      venueName: s.venueName,
      teamName: s.teamName,
      teamAbbr: s.teamAbbr,
      city: s.city,
      state: s.state,
      lat: s.lat,
      lng: s.lng,
      stopOrder: s.stopOrder,
      visited: s.visited,
    }));
    this.api.saveMyTrip(this.tripService.tripName(), stops).subscribe({
      next: () => {
        this.cloudSaving.set(false);
        this.cloudMsg.set('✓ Saved to cloud!');
        setTimeout(() => this.cloudMsg.set(''), 3000);
      },
      error: () => this.cloudSaving.set(false)
    });
  }
}
