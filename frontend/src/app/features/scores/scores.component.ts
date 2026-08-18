import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { Subject, timer } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';
import { ApiService } from '../../core/services/api.service';
import { ScheduleDate, Game } from '../../core/models/mlb.models';
import { DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-scores',
  standalone: true,
  imports: [DatePipe, MatCardModule, MatProgressSpinnerModule, MatChipsModule],
  templateUrl: './scores.component.html',
  styleUrl: './scores.component.scss'
})
export class ScoresComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private destroy$ = new Subject<void>();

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

  gameState(game: Game): string {
    return game.status.abstractGameState;
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
