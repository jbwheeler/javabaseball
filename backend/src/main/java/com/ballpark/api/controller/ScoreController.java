package com.ballpark.api.controller;

import com.ballpark.api.model.dto.MlbDtos.ScheduleDate;
import com.ballpark.api.service.MlbService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ScoreController {

    private final MlbService mlbService;

    public ScoreController(MlbService mlbService) {
        this.mlbService = mlbService;
    }

    @GetMapping("/scores")
    public List<ScheduleDate> getScores(@RequestParam(required = false) String date) {
        if (date == null) {
            return mlbService.getTodaySchedule();
        }
        return mlbService.getSchedule(date);
    }
}
