import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { LeaderCategory } from '../../core/models/mlb.models';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DevNotesComponent } from '../../shared/components/dev-notes/dev-notes.component';
import { DevNote } from '../../shared/components/dev-notes/dev-notes.model';

const STAT_META: Record<string, { label: string; abbr: string }> = {
  homeRuns:       { label: 'Home Runs',     abbr: 'HR'  },
  battingAverage: { label: 'Batting Avg',   abbr: 'AVG' },
  runsBattedIn:   { label: 'RBI',           abbr: 'RBI' },
  stolenBases:    { label: 'Stolen Bases',  abbr: 'SB'  },
  earnedRunAverage:{ label: 'ERA',          abbr: 'ERA' },
  strikeouts:     { label: 'Strikeouts',    abbr: 'K'   },
  wins:           { label: 'Wins',          abbr: 'W'   },
  saves:          { label: 'Saves',         abbr: 'SV'  },
};

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [MatProgressSpinnerModule, DevNotesComponent],
  templateUrl: './stats.component.html',
  styleUrl: './stats.component.scss'
})
export class StatsComponent implements OnInit {
  private api = inject(ApiService);

  readonly devNotes: DevNote[] = [
    { tech: 'java', concept: 'Two statGroup calls', explanation: 'The MLB API mixes pitchers into batting stats without statGroup filtering. MlbService makes separate calls with &statGroup=hitting and &statGroup=pitching, then merges the results.' },
    { tech: 'java', concept: 'List.of() / ArrayList', explanation: 'List.of() creates an immutable list for safe defaults. ArrayList is used when we need to merge two API results into one mutable list before returning.' },
    { tech: 'angular', concept: 'computed()', explanation: 'Derived signals. hitting and pitching are computed from the categories signal — they recalculate automatically when categories changes, with no manual subscription.' },
    { tech: 'angular', concept: 'inject()', explanation: 'Functional dependency injection. inject(ApiService) replaces constructor injection — cleaner syntax, works outside the constructor context.' },
  ];

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly categories = signal<LeaderCategory[]>([]);

  readonly hitting = computed(() =>
    this.categories().filter(c => c.statGroup === 'hitting')
  );
  readonly pitching = computed(() =>
    this.categories().filter(c => c.statGroup === 'pitching')
  );

  meta(category: string) {
    return STAT_META[category] ?? { label: category, abbr: category };
  }

  formatValue(category: string, value: string): string {
    if (category === 'battingAverage' || category === 'earnedRunAverage') {
      const n = parseFloat(value);
      if (isNaN(n)) return value;
      return category === 'battingAverage'
        ? n.toFixed(3).replace(/^0/, '')
        : n.toFixed(2);
    }
    return value;
  }

  ngOnInit() {
    this.api.getLeaders().subscribe({
      next: (cats) => {
        this.categories.set(cats);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Could not load stats. Is the backend running?');
      }
    });
  }
}
