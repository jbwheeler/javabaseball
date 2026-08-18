package com.ballpark.api.service;

import com.ballpark.api.model.dto.MlbDtos.StopPoint;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class RouteOptimizerService {

    public List<Integer> optimize(List<StopPoint> stops) {
        if (stops.size() <= 2) {
            return stops.stream().map(StopPoint::venueId).toList();
        }

        List<StopPoint> remaining = new ArrayList<>(stops.subList(1, stops.size()));
        List<Integer> result = new ArrayList<>();
        result.add(stops.getFirst().venueId());
        StopPoint current = stops.getFirst();

        while (!remaining.isEmpty()) {
            final StopPoint from = current;
            StopPoint nearest = remaining.stream()
                .min(Comparator.comparingDouble(s -> haversine(from, s)))
                .orElseThrow();
            result.add(nearest.venueId());
            remaining.remove(nearest);
            current = nearest;
        }
        return result;
    }

    private double haversine(StopPoint a, StopPoint b) {
        final double R = 3959.0; // Earth radius in miles
        double dLat = Math.toRadians(b.lat() - a.lat());
        double dLon = Math.toRadians(b.lng() - a.lng());
        double x = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                 + Math.cos(Math.toRadians(a.lat())) * Math.cos(Math.toRadians(b.lat()))
                 * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
    }
}
