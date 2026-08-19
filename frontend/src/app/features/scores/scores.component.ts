import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { Subject, timer } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';
import { DatePipe, SlicePipe, UpperCasePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ScheduleDate, Game, LinescoreInning } from '../../core/models/mlb.models';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DevNotesComponent } from '../../shared/components/dev-notes/dev-notes.component';
import { DevNote } from '../../shared/components/dev-notes/dev-notes.model';

@Component({
  selector: 'app-scores',
  standalone: true,
  imports: [DatePipe, SlicePipe, UpperCasePipe, MatProgressSpinnerModule, DevNotesComponent],
  templateUrl: './scores.component.html',
  styleUrl: './scores.component.scss'
})
export class ScoresComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private destroy$ = new Subject<void>();

  readonly devNotes: DevNote[] = [
    { tech: 'java', concept: 'RestClient', explanation: 'Spring 6.1 replacement for RestTemplate. Fluent API calls the MLB Stats API and deserializes JSON to records automatically.' },
    { tech: 'java', concept: '@JsonIgnoreProperties', explanation: 'Tells Jackson to silently ignore unknown fields from the MLB API response — future API additions won\'t break deserialization.' },
    { tech: 'java', concept: 'Java Records (DTOs)', explanation: 'Immutable data carriers with zero boilerplate. Game, Linescore, ProbablePitchers are all records — constructor, equals, hashCode generated automatically.' },
    { tech: 'angular', concept: 'RxJS timer + switchMap', explanation: 'Polls the backend every 30 seconds. switchMap cancels the previous in-flight request before making a new one — no stale responses.' },
    { tech: 'angular', concept: 'signal()', explanation: 'Reactive state for loading, error, and dates. The template re-renders automatically when any signal value changes.' },
    { tech: 'angular', concept: 'Standalone component', explanation: 'No NgModule needed. Imports are declared directly on the component — Angular resolves the dependency graph at build time.' },
  ];

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly dates = signal<ScheduleDate[]>([]);
  readonly lastUpdated = signal<Date | null>(null);

  ngOnInit() {
    timer(0, 30_000).pipe(
      takeUntil(this.destroy$),
      switchMap(() => this.api.getScores())
    ).subscribe({
      next: (dates) => {
        this.dates.set(dates);
        this.loading.set(false);
        this.error.set(null);
        this.lastUpdated.set(new Date());
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Could not load scores. Is the backend running?');
      }
    });
  }

  gameState(game: Game): 'preview' | 'live' | 'final' {
    const s = game.status.abstractGameState?.toLowerCase();
    if (s === 'live') return 'live';
    if (s === 'final') return 'final';
    return 'preview';
  }

  gameTime(game: Game): string {
    return new Date(game.gameDate).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  inningLabel(game: Game): string {
    const ls = game.linescore;
    if (!ls?.currentInningOrdinal) return game.status.detailedState;
    const half = ls.inningHalf === 'Top' ? '▲' : '▼';
    return `${half} ${ls.currentInningOrdinal}`;
  }

  outsLabel(game: Game): string {
    const outs = game.linescore?.outs ?? 0;
    return `${outs} ${outs === 1 ? 'out' : 'outs'}`;
  }

  innings(game: Game): LinescoreInning[] {
    return game.linescore?.innings ?? [];
  }

  rhe(game: Game, side: 'home' | 'away'): { r: number; h: number; e: number } {
    const t = game.linescore?.teams?.[side];
    return { r: t?.runs ?? 0, h: t?.hits ?? 0, e: t?.errors ?? 0 };
  }

  inningRuns(inning: LinescoreInning, side: 'home' | 'away'): string {
    const runs = inning[side]?.runs;
    return runs == null ? '-' : String(runs);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
