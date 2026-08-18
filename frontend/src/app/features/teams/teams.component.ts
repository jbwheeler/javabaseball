import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { MlbTeam } from '../../core/models/mlb.models';
import { teamPrimaryColor } from '../../core/utils/team-colors';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-teams',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatProgressSpinnerModule],
  templateUrl: './teams.component.html',
  styleUrl: './teams.component.scss'
})
export class TeamsComponent implements OnInit {
  private api = inject(ApiService);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly teams = signal<MlbTeam[]>([]);

  readonly teamColor = teamPrimaryColor;

  ngOnInit() {
    this.api.getTeams().subscribe({
      next: (teams) => {
        this.teams.set(teams.sort((a, b) => a.name.localeCompare(b.name)));
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Could not load teams. Is the backend running?');
      }
    });
  }
}
