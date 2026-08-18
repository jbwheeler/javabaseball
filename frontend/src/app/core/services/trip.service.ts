import { Injectable, signal, computed, effect } from '@angular/core';
import { Stadium } from '../models/mlb.models';

export interface TripStop {
  venueId: number;
  venueName: string;
  teamName: string;
  teamAbbr: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  primaryColor: string;
  secondaryColor: string;
  stopOrder: number;
  visited: boolean;
}

const STORAGE_KEY = 'ballpark-trip';

@Injectable({ providedIn: 'root' })
export class TripService {
  readonly stops = signal<TripStop[]>(this.load());
  readonly tripName = signal<string>(localStorage.getItem('ballpark-trip-name') ?? 'My Road Trip');
  readonly count = computed(() => this.stops().length);

  constructor() {
    effect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(this.stops())));
    effect(() => localStorage.setItem('ballpark-trip-name', this.tripName()));
  }

  hasStop(venueId: number): boolean {
    return this.stops().some(s => s.venueId === venueId);
  }

  addStop(stadium: Stadium): void {
    if (this.hasStop(stadium.venueId)) return;
    this.stops.update(stops => [...stops, {
      venueId: stadium.venueId,
      venueName: stadium.venueName,
      teamName: stadium.teamName,
      teamAbbr: stadium.teamAbbr,
      city: stadium.city,
      state: stadium.state,
      lat: stadium.lat,
      lng: stadium.lng,
      primaryColor: stadium.primaryColor,
      secondaryColor: stadium.secondaryColor,
      stopOrder: stops.length,
      visited: false,
    }]);
  }

  removeStop(venueId: number): void {
    this.stops.update(stops =>
      stops.filter(s => s.venueId !== venueId).map((s, i) => ({ ...s, stopOrder: i }))
    );
  }

  moveStop(from: number, to: number): void {
    this.stops.update(stops => {
      const arr = [...stops];
      const [item] = arr.splice(from, 1);
      arr.splice(to, 0, item);
      return arr.map((s, i) => ({ ...s, stopOrder: i }));
    });
  }

  toggleVisited(venueId: number): void {
    this.stops.update(stops =>
      stops.map(s => s.venueId === venueId ? { ...s, visited: !s.visited } : s)
    );
  }

  reorderByIds(orderedIds: number[]): void {
    const map = new Map(this.stops().map(s => [s.venueId, s]));
    this.stops.set(orderedIds.map((id, i) => ({ ...map.get(id)!, stopOrder: i })));
  }

  clear(): void {
    this.stops.set([]);
  }

  private load(): TripStop[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
}
