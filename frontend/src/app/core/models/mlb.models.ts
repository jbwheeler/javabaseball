export interface Stadium {
  venueId: number;
  venueName: string;
  teamId: number;
  teamName: string;
  teamAbbr: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  primaryColor: string;
  secondaryColor: string;
}

export interface MlbTeam {
  id: number;
  name: string;
  abbreviation: string;
  teamName: string;
  locationName: string;
  active: boolean;
  venue: { id: number; name: string };
  league: { id: number; name: string };
  division: { id: number; name: string };
}

export interface TeamDetail {
  id: number;
  name: string;
  abbreviation: string;
  teamName: string;
  locationName: string;
  active: boolean;
  venue: {
    id: number;
    name: string;
    location?: {
      city: string;
      state: string;
      stateAbbrev: string;
      defaultCoordinates?: { latitude: number; longitude: number };
    };
  };
  league: { id: number; name: string };
  division: { id: number; name: string };
}

export interface ScheduleDate {
  date: string;
  totalGames: number;
  games: Game[];
}

export interface Game {
  gamePk: number;
  gameDate: string;
  status: GameStatus;
  teams: { away: GameTeam; home: GameTeam };
  venue: { id: number; name: string };
  linescore?: Linescore;
  probablePitchers?: { home?: { id: number; fullName: string }; away?: { id: number; fullName: string } };
}

export interface Linescore {
  currentInning?: number;
  currentInningOrdinal?: string;
  inningHalf?: string;
  outs?: number;
  innings?: LinescoreInning[];
  teams?: { home: LinescoreHalf; away: LinescoreHalf };
}

export interface LinescoreInning {
  num: number;
  home: LinescoreHalf;
  away: LinescoreHalf;
}

export interface LinescoreHalf {
  runs?: number;
  hits?: number;
  errors?: number;
}

export interface GameStatus {
  abstractGameState: string;
  detailedState: string;
  statusCode: string;
}

export interface GameTeam {
  score?: number;
  team: { id: number; name: string };
  isWinner?: boolean;
  leagueRecord: { wins: number; losses: number; pct: string };
}

export interface StandingRecord {
  division: { id: number; name: string };
  league: { id: number; name: string };
  lastUpdated: string;
  teamRecords: TeamRecord[];
}

export interface TeamRecord {
  team: { id: number; name: string };
  wins: number;
  losses: number;
  pct: string;
  divisionRank: string;
  leagueRank: string;
  gamesBack: string;
  winningPercentage: string;
  divisionLeader: boolean;
  wildCardLeader: boolean;
}

export interface RosterEntry {
  person: { id: number; fullName: string };
  jerseyNumber: string;
  position: { name: string; abbreviation: string; type: string };
  status: { description: string };
}

export interface LeaderCategory {
  leaderCategory: string;
  season: string;
  leaders: LeaderEntry[];
  statGroup: string;
}

export interface LeaderEntry {
  rank: number;
  value: string;
  team: { id: number; name: string };
  person: { id: number; fullName: string };
}

export interface OddsEvent {
  id: string;
  sportKey: string;
  commenceTime: string;
  homeTeam: string;
  awayTeam: string;
  bookmakers: Bookmaker[];
}

export interface Bookmaker {
  key: string;
  title: string;
  markets: OddsMarket[];
}

export interface OddsMarket {
  key: string;
  outcomes: OddsOutcome[];
}

export interface OddsOutcome {
  name: string;
  price: number;
}
