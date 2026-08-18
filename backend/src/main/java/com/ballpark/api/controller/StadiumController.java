package com.ballpark.api.controller;

import com.ballpark.api.model.dto.Stadium;
import com.ballpark.api.service.MlbService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class StadiumController {

    private final MlbService mlbService;

    public StadiumController(MlbService mlbService) {
        this.mlbService = mlbService;
    }

    @GetMapping("/stadiums")
    public List<Stadium> getStadiums() {
        return mlbService.getAllStadiums();
    }
}
