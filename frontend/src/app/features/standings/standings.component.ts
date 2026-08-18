import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { StandingRecord } from '../../core/models/mlb.models';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-standings',
  standalone: true,
  imports: [MatTableModule, MatProgressSpinnerModule],
  templateUrl: './standings.component.html',
  styleUrl: './standings.component.scss'
})
export class StandingsComponent implements OnInit {
  private api = inject(ApiService);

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
