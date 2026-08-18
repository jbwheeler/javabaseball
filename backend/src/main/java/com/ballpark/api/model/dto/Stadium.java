package com.ballpark.api.model.dto;

public record Stadium(
    int venueId,
    String venueName,
    int teamId,
    String teamName,
    String teamAbbr,
    String city,
    String state,
    double lat,
    double lng,
    String primaryColor,
    String secondaryColor
) {}
