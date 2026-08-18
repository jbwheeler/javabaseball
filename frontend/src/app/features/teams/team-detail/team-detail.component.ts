import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { TeamDetail, RosterEntry } from '../../../core/models/mlb.models';
import { teamPrimaryColor } from '../../../core/utils/team-colors';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-team-detail',
  standalone: true,
  imports: [RouterLink, MatTableModule, MatProgressSpinnerModule, MatButtonModule],
  templateUrl: './team-detail.component.html',
  styleUrl: './team-detail.component.scss'
})
export class TeamDetailComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly team = signal<TeamDetail | null>(null);
  readonly roster = signal<RosterEntry[]>([]);

  readonly rosterColumns = ['number', 'name', 'position', 'type'];

  readonly teamColor = teamPrimaryColor;

  posChipClass(posType: string): string {
    return 'pos-' + posType.toLowerCase().replaceAll(' ', '-');
  }

  ngOnInit() {
    const teamId = parseInt(this.route.snapshot.paramMap.get('teamId') ?? '0');
    if (!teamId) {
      this.loading.set(false);
      this.error.set('Invalid team ID.');
      return;
    }
    forkJoin({
      team: this.api.getTeam(teamId),
      roster: this.api.getTeamRoster(teamId)
    }).subscribe({
      next: ({ team, roster }) => {
        this.team.set(team);
        this.roster.set(roster.sort((a, b) => {
          const posOrder: Record<string, number> = { Pitcher: 0, Catcher: 1, Infielder: 2, Outfielder: 3, 'Designated Hitter': 4 };
          return (posOrder[a.position.type] ?? 5) - (posOrder[b.position.type] ?? 5)
              || a.person.fullName.localeCompare(b.person.fullName);
        }));
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Could not load team. Is the backend running?');
      }
    });
  }
}
