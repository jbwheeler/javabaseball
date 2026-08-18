package com.ballpark.api.controller;

import com.ballpark.api.model.dto.MlbDtos.StandingRecord;
import com.ballpark.api.service.MlbService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class StandingsController {

    private final MlbService mlbService;

    public StandingsController(MlbService mlbService) {
        this.mlbService = mlbService;
    }

    @GetMapping("/standings")
    public List<StandingRecord> getStandings() {
        return mlbService.getStandings();
    }
}
