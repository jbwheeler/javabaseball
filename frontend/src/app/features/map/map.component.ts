import {
  Component, OnInit, OnDestroy, AfterViewInit,
  ViewChild, ElementRef, inject, signal, effect
} from '@angular/core';
import mapboxgl from 'mapbox-gl';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { TripService, TripStop } from '../../core/services/trip.service';
import { Stadium } from '../../core/models/mlb.models';
import { environment } from '../../../environments/environment';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { DevNotesComponent } from '../../shared/components/dev-notes/dev-notes.component';
import { DevNote } from '../../shared/components/dev-notes/dev-notes.model';

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [RouterLink, MatProgressSpinnerModule, MatButtonModule, DevNotesComponent],
  templateUrl: './map.component.html',
  styleUrl: './map.component.scss'
})
export class MapComponent implements AfterViewInit, OnDestroy {
  readonly devNotes: DevNote[] = [
    { tech: 'java', concept: 'Two-call stadium build', explanation: 'The /stadiums endpoint fetches teams and venues separately, joins them by venueId using a Map, then zips coordinates + team colors into Stadium DTOs.' },
    { tech: 'java', concept: 'Stream.filter(Objects::nonNull)', explanation: 'Some venues have no coordinates. Rather than crashing, nonNull filter drops them cleanly — the stream continues with only valid stadiums.' },
    { tech: 'angular', concept: 'effect()', explanation: 'Runs whenever tripService.stops() changes. Automatically redraws route line and updates marker styles — no manual subscription or change detection call needed.' },
    { tech: 'angular', concept: 'AfterViewInit', explanation: 'Mapbox needs the DOM element to exist before initializing. AfterViewInit fires after Angular renders the template — safe to read @ViewChild here.' },
    { tech: 'angular', concept: 'Event delegation', explanation: 'Popup buttons are raw HTML inside Mapbox — outside Angular\'s zone. A single document-level click handler catches all popup button clicks via closest() instead of binding per-marker.' },
  ];
  @ViewChild('mapContainer') mapContainer!: ElementRef<HTMLDivElement>;

  private readonly api = inject(ApiService);
  readonly tripService = inject(TripService);

  private map?: mapboxgl.Map;
  private readonly markerElMap = new Map<number, HTMLElement>();
  private readonly stadiumsMap = new Map<number, Stadium>();
  private readonly sharedPopup = new mapboxgl.Popup({ offset: 25, maxWidth: '240px', closeOnClick: false });
  private markersReady = false;

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly showPanel = signal(false);

  constructor() {
    // Sync marker styles and route line whenever trip stops change
    effect(() => {
      const stops = this.tripService.stops();
      if (!this.markersReady || !this.map) return;
      this.syncMarkerStyles(stops);
      this.drawRoute(stops);
    });
  }

  ngAfterViewInit() {
    this.map = new mapboxgl.Map({
      container: this.mapContainer.nativeElement,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [-98, 39],
      zoom: 3.5,
      accessToken: environment.mapboxToken
    });

    this.map.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Close popup when clicking empty map
    this.map.on('click', () => this.sharedPopup.remove());

    this.map.on('load', () => {
      // Route line source + layer
      this.map!.addSource('route', {
        type: 'geojson',
        data: { type: 'Feature', geometry: { type: 'LineString', coordinates: [] }, properties: {} }
      });
      this.map!.addLayer({
        id: 'route-line',
        type: 'line',
        source: 'route',
        paint: { 'line-color': '#60a5fa', 'line-width': 2.5, 'line-dasharray': [2, 1.5] }
      });

      this.api.getStadiums().subscribe({
        next: (stadiums) => {
          stadiums.forEach(s => {
            this.stadiumsMap.set(s.venueId, s);
            this.addMarker(s);
          });
          this.loading.set(false);
          this.markersReady = true;
          // Sync initial state (stops may have been restored from localStorage)
          this.syncMarkerStyles(this.tripService.stops());
          this.drawRoute(this.tripService.stops());
        },
        error: () => {
          this.loading.set(false);
          this.error.set('Failed to load stadiums. Is the backend running?');
        }
      });
    });

    document.addEventListener('click', this.popupClickHandler);
  }

  private addMarker(stadium: Stadium): void {
    const el = document.createElement('div');
    el.className = 'stadium-marker';
    el.style.cssText = `
      width:14px;height:14px;border-radius:50%;
      background-color:${stadium.primaryColor};
      border:2px solid ${stadium.secondaryColor};
      cursor:pointer;
      box-shadow:0 1px 4px rgba(0,0,0,.5);
      transition:width .15s,height .15s,box-shadow .15s;
    `;

    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const inTrip = this.tripService.hasStop(stadium.venueId);
      this.sharedPopup
        .setLngLat([stadium.lng, stadium.lat])
        .setHTML(this.buildPopupHtml(stadium, inTrip))
        .addTo(this.map!);
    });

    new mapboxgl.Marker({ element: el })
      .setLngLat([stadium.lng, stadium.lat])
      .addTo(this.map!);

    this.markerElMap.set(stadium.venueId, el);
  }

  private buildPopupHtml(stadium: Stadium, inTrip: boolean): string {
    const stopNum = inTrip
      ? this.tripService.stops().findIndex(s => s.venueId === stadium.venueId) + 1
      : null;
    const btnStyle = `width:100%;padding:6px 10px;border:none;border-radius:6px;cursor:pointer;
      font-size:12px;font-weight:600;
      background:${inTrip ? '#dcfce7' : stadium.primaryColor};
      color:${inTrip ? '#166534' : '#fff'}`;
    return `
      <div style="padding:2px 2px 0">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
          <span style="width:10px;height:10px;border-radius:50%;background:${stadium.primaryColor};flex-shrink:0"></span>
          <strong style="font-size:13px;line-height:1.2">${stadium.venueName}</strong>
        </div>
        <p style="margin:0 0 1px;font-size:12px;color:#555">${stadium.teamName}</p>
        <p style="margin:0 0 10px;font-size:11px;color:#888">${stadium.city}, ${stadium.state}</p>
        <button data-add-stop="${stadium.venueId}" style="${btnStyle}">
          ${inTrip ? `✓ Stop #${stopNum} — Remove` : '+ Add to Trip'}
        </button>
      </div>`;
  }

  // Event delegation: handles "Add to Trip" / "Remove" clicks inside Mapbox popups
  private readonly popupClickHandler = (e: MouseEvent) => {
    const btn = (e.target as HTMLElement).closest('[data-add-stop]') as HTMLElement | null;
    if (!btn) return;
    e.stopPropagation();
    const venueId = parseInt(btn.dataset['addStop']!);
    const stadium = this.stadiumsMap.get(venueId);
    if (!stadium) return;
    if (this.tripService.hasStop(venueId)) {
      this.tripService.removeStop(venueId);
    } else {
      this.tripService.addStop(stadium);
      this.showPanel.set(true);
    }
    // Refresh popup content in-place
    this.sharedPopup.setHTML(this.buildPopupHtml(stadium, this.tripService.hasStop(venueId)));
  };

  private syncMarkerStyles(stops: TripStop[]): void {
    const tripIds = new Set(stops.map(s => s.venueId));
    this.markerElMap.forEach((el, venueId) => {
      const inTrip = tripIds.has(venueId);
      const s = this.stadiumsMap.get(venueId)!;
      if (inTrip) {
        el.style.width = '18px';
        el.style.height = '18px';
        el.style.border = '2.5px solid #fff';
        el.style.boxShadow = `0 0 0 2px ${s.primaryColor}, 0 2px 8px rgba(0,0,0,.6)`;
        el.style.zIndex = '10';
      } else {
        el.style.width = '14px';
        el.style.height = '14px';
        el.style.border = `2px solid ${s.secondaryColor}`;
        el.style.boxShadow = '0 1px 4px rgba(0,0,0,.5)';
        el.style.zIndex = '';
      }
    });
  }

  private drawRoute(stops: TripStop[]): void {
    const source = this.map?.getSource('route') as mapboxgl.GeoJSONSource | undefined;
    source?.setData({
      type: 'Feature',
      properties: {},
      geometry: { type: 'LineString', coordinates: stops.map(s => [s.lng, s.lat]) }
    });
  }

  removeStop(venueId: number): void {
    this.tripService.removeStop(venueId);
  }

  clearTrip(): void {
    this.tripService.clear();
    this.showPanel.set(false);
  }

  ngOnDestroy(): void {
    document.removeEventListener('click', this.popupClickHandler);
    this.sharedPopup.remove();
    this.map?.remove();
  }
}
