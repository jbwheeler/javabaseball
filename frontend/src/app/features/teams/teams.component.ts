import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { MlbTeam } from '../../core/models/mlb.models';
import { teamPrimaryColor } from '../../core/utils/team-colors';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DevNotesComponent } from '../../shared/components/dev-notes/dev-notes.component';
import { DevNote } from '../../shared/components/dev-notes/dev-notes.model';

@Component({
  selector: 'app-teams',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatProgressSpinnerModule, DevNotesComponent],
  templateUrl: './teams.component.html',
  styleUrl: './teams.component.scss'
})
export class TeamsComponent implements OnInit {
  private api = inject(ApiService);

  readonly devNotes: DevNote[] = [
    { tech: 'java', concept: 'Controller → Service → Repository', explanation: 'TeamsController calls MlbService which calls the MLB Stats API. Three layers, one job each: HTTP handling, business logic, data access.' },
    { tech: 'java', concept: 'Stream.filter().toList()', explanation: 'MlbService filters out inactive teams with stream().filter(MlbTeam::active) — method reference instead of a lambda. toList() returns an unmodifiable list.' },
    { tech: 'angular', concept: 'RouterLink', explanation: 'Declarative navigation. [routerLink]="[\'/teams\', team.id]" builds the URL from an array — Angular handles encoding and history management.' },
    { tech: 'angular', concept: 'signal() + ngOnInit', explanation: 'The teams signal starts empty. ngOnInit fires the HTTP call after the component is constructed — Angular lifecycle hook for initialization side effects.' },
  ];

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
