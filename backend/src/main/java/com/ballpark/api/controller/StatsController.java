package com.ballpark.api.controller;

import com.ballpark.api.model.dto.MlbDtos.LeaderCategory;
import com.ballpark.api.service.MlbService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class StatsController {

    private final MlbService mlbService;

    public StatsController(MlbService mlbService) {
        this.mlbService = mlbService;
    }

    @GetMapping("/stats/leaders")
    public List<LeaderCategory> getLeaders() {
        return mlbService.getLeaders();
    }
}
