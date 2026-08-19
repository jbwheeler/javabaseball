package com.ballpark.api.service;

import com.ballpark.api.model.dto.MlbDtos.*;
import com.ballpark.api.model.dto.Stadium;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;
import java.time.Year;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class MlbService {

    private static final String MLB_API = "https://statsapi.mlb.com/api/v1";

    private static final Map<String, String[]> TEAM_COLORS = Map.ofEntries(
        Map.entry("ARI", new String[]{"#A71930", "#E3D4AD"}),
        Map.entry("ATL", new String[]{"#CE1141", "#13274F"}),
        Map.entry("BAL", new String[]{"#DF4601", "#000000"}),
        Map.entry("BOS", new String[]{"#BD3039", "#0C2340"}),
        Map.entry("CHC", new String[]{"#0E3386", "#CC3433"}),
        Map.entry("CWS", new String[]{"#27251F", "#C4CED4"}),
        Map.entry("CIN", new String[]{"#C6011F", "#000000"}),
        Map.entry("CLE", new String[]{"#00385D", "#E31937"}),
        Map.entry("COL", new String[]{"#333366", "#C4CED4"}),
        Map.entry("DET", new String[]{"#0C2340", "#FA4616"}),
        Map.entry("HOU", new String[]{"#002D62", "#EB6E1F"}),
        Map.entry("KC",  new String[]{"#004687", "#C09A5B"}),
        Map.entry("LAA", new String[]{"#BA0021", "#003263"}),
        Map.entry("LAD", new String[]{"#005A9C", "#EF3E42"}),
        Map.entry("MIA", new String[]{"#00A3E0", "#EF3340"}),
        Map.entry("MIL", new String[]{"#FFC52F", "#12284B"}),
        Map.entry("MIN", new String[]{"#002B5C", "#D31145"}),
        Map.entry("NYM", new String[]{"#002D72", "#FF5910"}),
        Map.entry("NYY", new String[]{"#003087", "#C4CED4"}),
        Map.entry("OAK", new String[]{"#003831", "#EFB21E"}),
        Map.entry("ATH", new String[]{"#003831", "#EFB21E"}),
        Map.entry("PHI", new String[]{"#E81828", "#002D72"}),
        Map.entry("PIT", new String[]{"#FDB827", "#27251F"}),
        Map.entry("SD",  new String[]{"#2F241D", "#FFC425"}),
        Map.entry("SF",  new String[]{"#FD5A1E", "#27251F"}),
        Map.entry("SEA", new String[]{"#0C2C56", "#005C5C"}),
        Map.entry("STL", new String[]{"#C41E3A", "#0C2340"}),
        Map.entry("TB",  new String[]{"#092C5C", "#8FBCE6"}),
        Map.entry("TEX", new String[]{"#003278", "#C0111F"}),
        Map.entry("TOR", new String[]{"#134A8E", "#E8291C"}),
        Map.entry("WSH", new String[]{"#AB0003", "#14225A"})
    );

    private static final String[] DEFAULT_COLORS = {"#6b7280", "#374151"};

    private final RestClient restClient;

    public MlbService() {
        this.restClient = RestClient.create(MLB_API);
    }

    private <T> T get(String path, Class<T> type) {
        return restClient.get().uri(path).retrieve().body(type);
    }

    public List<Stadium> getAllStadiums() {
        var teams = get("/teams?sportId=1", TeamsResponse.class);
        var venues = get("/venues?sportId=1&hydrate=location", VenuesResponse.class);

        var venueMap = venues.venues().stream()
            .collect(Collectors.toMap(MlbVenue::id, Function.identity()));

        return teams.teams().stream()
            .filter(MlbTeam::active)
            .map(team -> {
                var venue = venueMap.get(team.venue().id());
                if (venue == null || venue.location() == null ||
                    venue.location().defaultCoordinates() == null) return null;
                var coords = venue.location().defaultCoordinates();
                var colors = TEAM_COLORS.getOrDefault(team.abbreviation(), DEFAULT_COLORS);
                return new Stadium(
                    team.venue().id(), team.venue().name(),
                    team.id(), team.name(), team.abbreviation(),
                    venue.location().city(), venue.location().stateAbbrev(),
                    coords.latitude(), coords.longitude(),
                    colors[0], colors[1]
                );
            })
            .filter(Objects::nonNull)
            .toList();
    }

    public List<ScheduleDate> getSchedule(String date) {
        var response = get(
            "/schedule?sportId=1&date=" + date + "&hydrate=probablePitcher(note),team,linescore",
            ScheduleResponse.class
        );
        return response.dates() != null ? response.dates() : List.of();
    }

    public List<ScheduleDate> getTodaySchedule() {
        return getSchedule(LocalDate.now().toString());
    }

    public List<StandingRecord> getStandings() {
        int season = Year.now().getValue();
        var standingsResponse = get(
            "/standings?leagueId=103,104&season=" + season + "&standingsTypes=regularSeason",
            StandingsResponse.class
        );
        var divisionsResponse = get("/divisions?sportId=1", DivisionsResponse.class);

        var divNames = divisionsResponse.divisions().stream()
            .collect(Collectors.toMap(MlbDivision::id, d -> shorten(d.name())));

        List<StandingRecord> rawRecords = standingsResponse.records() != null
            ? standingsResponse.records() : List.of();
        return rawRecords.stream()
            .map(r -> new StandingRecord(
                new DivisionRef(r.division().id(), divNames.getOrDefault(r.division().id(), "Division " + r.division().id())),
                r.league(),
                r.lastUpdated(),
                r.teamRecords()
            ))
            .toList();
    }

    private static String shorten(String name) {
        return name.replace("American League", "AL").replace("National League", "NL");
    }

    public List<MlbTeam> getTeams() {
        var response = get("/teams?sportId=1", TeamsResponse.class);
        return response.teams().stream().filter(MlbTeam::active).toList();
    }

    public MlbTeamDetail getTeam(int teamId) {
        var response = get(
            "/teams/" + teamId + "?hydrate=venue(location)",
            TeamDetailResponse.class
        );
        return response.teams().stream()
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("Team not found: " + teamId));
    }

    public List<LeaderCategory> getLeaders() {
        int season = Year.now().getValue();
        var hitting = get(
            "/stats/leaders?leaderCategories=homeRuns,battingAverage,runsBattedIn,stolenBases&limit=5&sportId=1&season=" + season + "&statGroup=hitting",
            StatsLeadersResponse.class
        );
        var pitching = get(
            "/stats/leaders?leaderCategories=earnedRunAverage,strikeouts,wins,saves&limit=5&sportId=1&season=" + season + "&statGroup=pitching",
            StatsLeadersResponse.class
        );
        List<LeaderCategory> result = new ArrayList<>();
        if (hitting.leagueLeaders() != null)  result.addAll(hitting.leagueLeaders());
        if (pitching.leagueLeaders() != null) result.addAll(pitching.leagueLeaders());
        return result;
    }

    public List<RosterEntry> getTeamRoster(int teamId) {
        var response = get("/teams/" + teamId + "/roster?rosterType=active", RosterResponse.class);
        return response.roster() != null ? response.roster() : List.of();
    }
}
