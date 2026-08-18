export interface Trip {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  stops?: TripStop[];
}

export interface TripStop {
  id: string;
  trip_id: string;
  venue_id: number;
  venue_name: string;
  team_name: string;
  team_abbr: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  stop_order: number;
  visited: boolean;
  game_date: string | null;
  game_pk: number | null;
}

export type TripInsert = Omit<Trip, 'id' | 'created_at' | 'updated_at' | 'stops'>;
export type TripStopInsert = Omit<TripStop, 'id'>;
