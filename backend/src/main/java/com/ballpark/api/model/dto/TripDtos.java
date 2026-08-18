package com.ballpark.api.model.dto;

import java.util.List;
import java.util.UUID;

public class TripDtos {
    public record StopData(int venueId, String venueName, String teamName, String teamAbbr,
                            String city, String state, double lat, double lng,
                            int stopOrder, boolean visited) {}

    public record TripSaveRequest(String name, List<StopData> stops) {}

    public record StopDto(UUID id, int venueId, String venueName, String teamName, String teamAbbr,
                           String city, String state, double lat, double lng,
                           int stopOrder, boolean visited) {}

    public record TripDto(UUID id, String name, List<StopDto> stops) {}
}
