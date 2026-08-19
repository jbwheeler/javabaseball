package com.ballpark.api.model.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

public class MlbDtos {

    // ── Teams ────────────────────────────────────────────────────────────────

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record TeamsResponse(List<MlbTeam> teams) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record MlbTeam(int id, String name, String abbreviation, String teamName,
                          String locationName, boolean active,
                          VenueRef venue, LeagueRef league, DivisionRef division) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record VenueRef(int id, String name) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record LeagueRef(int id, String name) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record DivisionRef(int id, String name) {}

    // ── Venues ───────────────────────────────────────────────────────────────

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record VenuesResponse(List<MlbVenue> venues) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record MlbVenue(int id, String name, VenueLocation location) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record VenueLocation(String city, String state, String stateAbbrev,
                                 Coordinates defaultCoordinates) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Coordinates(double latitude, double longitude) {}

    // ── Schedule / Scores ────────────────────────────────────────────────────

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record ScheduleResponse(List<ScheduleDate> dates) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record ScheduleDate(String date, int totalGames, List<Game> games) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Game(long gamePk, String gameDate, GameStatus status,
                       GameTeams teams, VenueRef venue,
                       Linescore linescore, ProbablePitchers probablePitchers) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Linescore(Integer currentInning, String currentInningOrdinal,
                             String inningHalf, Integer outs,
                             List<LinescoreInning> innings, LinescoreTeams teams) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record LinescoreInning(int num, LinescoreHalf home, LinescoreHalf away) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record LinescoreHalf(Integer runs, Integer hits, Integer errors) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record LinescoreTeams(LinescoreHalf home, LinescoreHalf away) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record ProbablePitchers(PersonRef home, PersonRef away) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record GameStatus(String abstractGameState, String detailedState,
                              String statusCode) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record GameTeams(GameTeam away, GameTeam home) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record GameTeam(Integer score, TeamRef team, Boolean isWinner,
                            LeagueRecord leagueRecord, PersonRef probablePitcher) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record TeamRef(int id, String name, String abbreviation) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record LeagueRecord(int wins, int losses, String pct) {}

    // ── Standings ────────────────────────────────────────────────────────────

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record StandingsResponse(List<StandingRecord> records) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record StandingRecord(DivisionRef division, LeagueRef league,
                                  String lastUpdated, List<TeamRecord> teamRecords) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record TeamRecord(TeamRef team, int wins, int losses, String pct,
                              String divisionRank, String leagueRank,
                              String gamesBack, String winningPercentage,
                              boolean divisionLeader, boolean wildCardLeader) {}

    // ── Divisions ────────────────────────────────────────────────────────────

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record DivisionsResponse(List<MlbDivision> divisions) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record MlbDivision(int id, String name) {}

    // ── Team Detail (hydrated venue) ─────────────────────────────────────────

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record TeamDetailResponse(List<MlbTeamDetail> teams) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record MlbTeamDetail(
        int id, String name, String abbreviation, String teamName, String locationName,
        boolean active, MlbVenue venue, LeagueRef league, DivisionRef division
    ) {}

    // ── Stats Leaders ────────────────────────────────────────────────────────

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record StatsLeadersResponse(List<LeaderCategory> leagueLeaders) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record LeaderCategory(String leaderCategory, String season,
                                  List<LeaderEntry> leaders, String statGroup) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record LeaderEntry(int rank, String value, TeamRef team, PersonRef person) {}

    // ── Route Optimizer ──────────────────────────────────────────────────────

    public record StopPoint(int venueId, double lat, double lng) {}

    // ── Roster ───────────────────────────────────────────────────────────────

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record RosterResponse(List<RosterEntry> roster) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record RosterEntry(PersonRef person, String jerseyNumber,
                               Position position, RosterStatus status) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record PersonRef(int id, String fullName) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Position(String name, String abbreviation, String type) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record RosterStatus(String description) {}
}
