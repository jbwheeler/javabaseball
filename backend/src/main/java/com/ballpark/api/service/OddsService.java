package com.ballpark.api.service;

import com.ballpark.api.model.dto.OddsDtos.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;

@Service
public class OddsService {

    private static final String ODDS_API = "https://api.the-odds-api.com/v4";
    private static final String SPORT = "baseball_mlb";

    @Value("${odds.api.key}")
    private String apiKey;

    private final RestClient restClient;

    public OddsService(ObjectMapper defaultMapper) {
        // The-Odds-API returns snake_case; use a dedicated mapper so our own responses stay camelCase
        ObjectMapper snakeMapper = defaultMapper.copy()
            .setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE);
        MappingJackson2HttpMessageConverter converter = new MappingJackson2HttpMessageConverter(snakeMapper);

        this.restClient = RestClient.builder()
            .baseUrl(ODDS_API)
            .messageConverters(c -> { c.clear(); c.add(converter); })
            .build();
    }

    private <T> T get(String path, Class<T> type) {
        return restClient.get().uri(path).retrieve().body(type);
    }

    public List<OddsEvent> getGameOdds() {
        String path = "/sports/" + SPORT + "/odds?apiKey=" + apiKey
            + "&regions=us&markets=h2h&oddsFormat=american";
        OddsEvent[] events = get(path, OddsEvent[].class);
        return events != null ? List.of(events) : List.of();
    }

    public List<OddsEvent> getWorldSeriesOdds() {
        String path = "/sports/baseball_mlb_world_series_winner/odds?apiKey=" + apiKey
            + "&regions=us&markets=outrights&oddsFormat=american";
        try {
            OddsEvent[] events = get(path, OddsEvent[].class);
            return events != null ? List.of(events) : List.of();
        } catch (Exception e) {
            return List.of();
        }
    }
}
