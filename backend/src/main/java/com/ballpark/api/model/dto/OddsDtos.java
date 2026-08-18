package com.ballpark.api.model.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

public class OddsDtos {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record OddsEvent(
        String id,
        String sportKey,
        String commenceTime,
        String homeTeam,
        String awayTeam,
        List<Bookmaker> bookmakers
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Bookmaker(
        String key,
        String title,
        List<Market> markets
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Market(
        String key,
        List<Outcome> outcomes
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Outcome(
        String name,
        int price
    ) {}
}
