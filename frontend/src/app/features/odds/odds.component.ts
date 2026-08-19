import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { OddsEvent, OddsOutcome } from '../../core/models/mlb.models';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { DevNotesComponent } from '../../shared/components/dev-notes/dev-notes.component';
import { DevNote } from '../../shared/components/dev-notes/dev-notes.model';

@Component({
  selector: 'app-odds',
  standalone: true,
  imports: [DatePipe, MatProgressSpinnerModule, MatTabsModule, DevNotesComponent],
  templateUrl: './odds.component.html',
  styleUrl: './odds.component.scss'
})
export class OddsComponent implements OnInit {
  private api = inject(ApiService);

  readonly devNotes: DevNote[] = [
    { tech: 'java', concept: 'Custom ObjectMapper per client', explanation: 'The-Odds-API returns snake_case JSON. OddsService uses its own RestClient with a SNAKE_CASE ObjectMapper so deserialization works without affecting Spring MVC\'s camelCase output.' },
    { tech: 'java', concept: 'RestClient builder', explanation: 'RestClient.builder() lets us attach a custom message converter per client instance — clean isolation between external API conventions and internal conventions.' },
    { tech: 'angular', concept: 'MatTabs', explanation: 'Angular Material tab group. Each tab lazily renders its content — the World Series futures panel only runs its binding logic when that tab is active.' },
    { tech: 'angular', concept: 'computed()', explanation: 'bestOdds and formatted prices are computed signals derived from the raw API data — recalculate automatically, no manual updates needed.' },
  ];

  readonly loadingGames = signal(true);
  readonly loadingFutures = signal(true);
  readonly errorGames = signal<string | null>(null);
  readonly errorFutures = signal<string | null>(null);
  readonly games = signal<OddsEvent[]>([]);
  readonly worldSeries = signal<OddsOutcome[]>([]);

  readonly sortedWorldSeries = computed(() =>
    [...this.worldSeries()].sort((a, b) => a.price - b.price)
  );

  ngOnInit() {
    this.api.getGameOdds().subscribe({
      next: (events) => {
        this.games.set(events.slice(0, 15));
        this.loadingGames.set(false);
      },
      error: () => {
        this.loadingGames.set(false);
        this.errorGames.set('Could not load game odds.');
      }
    });

    this.api.getWorldSeriesOdds().subscribe({
      next: (events) => {
        const outcomes = events[0]?.bookmakers[0]?.markets[0]?.outcomes ?? [];
        this.worldSeries.set(outcomes);
        this.loadingFutures.set(false);
      },
      error: () => {
        this.loadingFutures.set(false);
        this.errorFutures.set('Could not load futures odds.');
      }
    });
  }

  getBestOdds(event: OddsEvent, teamName: string): number | null {
    let best: number | null = null;
    for (const bm of event.bookmakers) {
      for (const mkt of bm.markets) {
        if (mkt.key !== 'h2h') continue;
        const outcome = mkt.outcomes.find(o => o.name === teamName);
        if (!outcome) continue;
        if (best === null || outcome.price > best) best = outcome.price;
      }
    }
    return best;
  }

  formatOdds(price: number | null): string {
    if (price === null) return '—';
    return price > 0 ? `+${price}` : `${price}`;
  }

  oddsClass(price: number | null): string {
    if (price === null) return '';
    return price > 0 ? 'underdog' : 'favorite';
  }
}
