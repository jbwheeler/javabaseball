package com.ballpark.api.controller;

import com.ballpark.api.model.dto.MlbDtos.MlbTeam;
import com.ballpark.api.model.dto.MlbDtos.MlbTeamDetail;
import com.ballpark.api.model.dto.MlbDtos.RosterEntry;
import com.ballpark.api.service.MlbService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class TeamsController {

    private final MlbService mlbService;

    public TeamsController(MlbService mlbService) {
        this.mlbService = mlbService;
    }

    @GetMapping("/teams")
    public List<MlbTeam> getTeams() {
        return mlbService.getTeams();
    }

    @GetMapping("/teams/{teamId}")
    public MlbTeamDetail getTeam(@PathVariable int teamId) {
        return mlbService.getTeam(teamId);
    }

    @GetMapping("/teams/{teamId}/roster")
    public List<RosterEntry> getRoster(@PathVariable int teamId) {
        return mlbService.getTeamRoster(teamId);
    }
}
