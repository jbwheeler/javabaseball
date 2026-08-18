import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  Stadium, MlbTeam, TeamDetail, ScheduleDate, StandingRecord,
  RosterEntry, LeaderCategory, OddsEvent
} from '../models/mlb.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getStadiums() {
    return this.http.get<Stadium[]>(`${this.base}/stadiums`);
  }

  getScores(date?: string) {
    if (date) {
      return this.http.get<ScheduleDate[]>(`${this.base}/scores`, { params: { date } });
    }
    return this.http.get<ScheduleDate[]>(`${this.base}/scores`);
  }

  getStandings() {
    return this.http.get<StandingRecord[]>(`${this.base}/standings`);
  }

  getTeams() {
    return this.http.get<MlbTeam[]>(`${this.base}/teams`);
  }

  getTeam(teamId: number) {
    return this.http.get<TeamDetail>(`${this.base}/teams/${teamId}`);
  }

  getTeamRoster(teamId: number) {
    return this.http.get<RosterEntry[]>(`${this.base}/teams/${teamId}/roster`);
  }

  getLeaders() {
    return this.http.get<LeaderCategory[]>(`${this.base}/stats/leaders`);
  }

  getGameOdds() {
    return this.http.get<OddsEvent[]>(`${this.base}/odds/games`);
  }

  getWorldSeriesOdds() {
    return this.http.get<OddsEvent[]>(`${this.base}/odds/world-series`);
  }

  optimizeRoute(stops: { venueId: number; lat: number; lng: number }[]) {
    return this.http.post<number[]>(`${this.base}/trips/optimize`, stops);
  }

  getMyTrip() {
    return this.http.get<BackendTripDto | null>(`${this.base}/trips/mine`);
  }

  saveMyTrip(name: string, stops: BackendStopData[]) {
    return this.http.put<BackendTripDto>(`${this.base}/trips/mine`, { name, stops });
  }
}

export interface BackendStopData {
  venueId: number;
  venueName: string;
  teamName: string;
  teamAbbr: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  stopOrder: number;
  visited: boolean;
}

export interface BackendStopDto extends BackendStopData {
  id: string;
}

export interface BackendTripDto {
  id: string;
  name: string;
  stops: BackendStopDto[];
}
