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

@Component({
  selector: 'app-trips',
  standalone: true,
  imports: [
    RouterLink,
    CdkDrag, CdkDropList, CdkDragHandle, CdkDragPreview, CdkDragPlaceholder,
    MatButtonModule, MatCheckboxModule, MatIconModule, MatProgressSpinnerModule
  ],
  templateUrl: './trips.component.html',
  styleUrl: './trips.component.scss'
})
export class TripsComponent implements OnInit {
  readonly tripService = inject(TripService);
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);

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
