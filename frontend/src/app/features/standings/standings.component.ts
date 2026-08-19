import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { StandingRecord } from '../../core/models/mlb.models';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DevNotesComponent } from '../../shared/components/dev-notes/dev-notes.component';
import { DevNote } from '../../shared/components/dev-notes/dev-notes.model';

@Component({
  selector: 'app-standings',
  standalone: true,
  imports: [MatTableModule, MatProgressSpinnerModule, DevNotesComponent],
  templateUrl: './standings.component.html',
  styleUrl: './standings.component.scss'
})
export class StandingsComponent implements OnInit {
  private api = inject(ApiService);

  readonly devNotes: DevNote[] = [
    { tech: 'java', concept: 'Two-call enrichment', explanation: 'The MLB API returns null for division names in standings. MlbService makes a second call to /divisions, builds a lookup map, and enriches each record before returning.' },
    { tech: 'java', concept: 'Stream.collect(toMap)', explanation: 'Transforms the divisions list into a Map<id, name> in one line — used for O(1) lookups when enriching each standing record.' },
    { tech: 'java', concept: '@Service', explanation: 'Marks MlbService as a Spring-managed bean. Spring instantiates it once, injects it wherever needed — no manual object creation.' },
    { tech: 'angular', concept: 'MatTable', explanation: 'Angular Material data table. Columns are declared in the component, bound in the template with matColumnDef — automatically handles row rendering.' },
    { tech: 'angular', concept: 'Lazy loading', explanation: 'This component is not in the initial bundle. Angular downloads it only when the user navigates to /standings, keeping startup fast.' },
  ];

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly records = signal<StandingRecord[]>([]);
  readonly columns = ['rank', 'team', 'w', 'l', 'pct', 'gb'];

  ngOnInit() {
    this.api.getStandings().subscribe({
      next: (records) => {
        this.records.set(this.sortDivisions(records));
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Could not load standings. Is the backend running?');
      }
    });
  }

  private sortDivisions(records: StandingRecord[]): StandingRecord[] {
    const isAL = (name: string) => name.startsWith('AL') || name.toLowerCase().includes('american');
    const divOrder = (name: string) => {
      if (name.includes('East')) return 0;
      if (name.includes('Central')) return 1;
      if (name.includes('West')) return 2;
      return 3;
    };
    return [...records].sort((a, b) => {
      const an = a.division.name ?? '';
      const bn = b.division.name ?? '';
      const lg = (isAL(an) ? 0 : 1) - (isAL(bn) ? 0 : 1);
      return lg !== 0 ? lg : divOrder(an) - divOrder(bn);
    });
  }
}
