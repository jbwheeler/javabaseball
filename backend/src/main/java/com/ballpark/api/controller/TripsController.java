package com.ballpark.api.controller;

import com.ballpark.api.model.dto.MlbDtos.StopPoint;
import com.ballpark.api.model.entity.AppUser;
import com.ballpark.api.service.RouteOptimizerService;
import com.ballpark.api.model.dto.TripDtos.*;
import com.ballpark.api.service.TripApiService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
@RequiredArgsConstructor
public class TripsController {

    private final RouteOptimizerService optimizer;
    private final TripApiService tripApiService;

    @PostMapping("/optimize")
    public List<Integer> optimize(@RequestBody List<StopPoint> stops) {
        return optimizer.optimize(stops);
    }

    @GetMapping("/mine")
    public TripDto getMyTrip(@AuthenticationPrincipal AppUser user) {
        return tripApiService.getTrip(user);
    }

    @PutMapping("/mine")
    public TripDto saveMyTrip(@AuthenticationPrincipal AppUser user,
                               @RequestBody TripSaveRequest req) {
        return tripApiService.saveTrip(user, req);
    }

    @DeleteMapping("/mine")
    public void deleteMyTrip(@AuthenticationPrincipal AppUser user) {
        tripApiService.deleteTrip(user);
    }
}
