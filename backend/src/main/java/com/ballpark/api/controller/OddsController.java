package com.ballpark.api.controller;

import com.ballpark.api.model.dto.OddsDtos.OddsEvent;
import com.ballpark.api.service.OddsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/odds")
public class OddsController {

    private final OddsService oddsService;

    public OddsController(OddsService oddsService) {
        this.oddsService = oddsService;
    }

    @GetMapping("/games")
    public List<OddsEvent> getGameOdds() {
        return oddsService.getGameOdds();
    }

    @GetMapping("/world-series")
    public List<OddsEvent> getWorldSeriesOdds() {
        return oddsService.getWorldSeriesOdds();
    }
}
