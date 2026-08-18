package com.ballpark.api.service;

import com.ballpark.api.model.dto.TripDtos.*;
import com.ballpark.api.model.entity.AppUser;
import com.ballpark.api.model.entity.Trip;
import com.ballpark.api.model.entity.TripStop;
import com.ballpark.api.repository.TripRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TripApiService {

    private final TripRepository tripRepository;

    @Transactional(readOnly = true)
    public TripDto getTrip(AppUser user) {
        return tripRepository.findFirstByUser(user)
            .map(this::toDto)
            .orElse(null);
    }

    @Transactional
    public TripDto saveTrip(AppUser user, TripSaveRequest req) {
        Trip trip = tripRepository.findFirstByUser(user).orElseGet(() -> {
            Trip t = new Trip();
            t.setUser(user);
            return t;
        });

        trip.setName(req.name() != null ? req.name() : "My Road Trip");
        trip.getStops().clear();

        if (req.stops() != null) {
            for (StopData s : req.stops()) {
                TripStop stop = new TripStop();
                stop.setTrip(trip);
                stop.setVenueId(s.venueId());
                stop.setVenueName(s.venueName());
                stop.setTeamName(s.teamName());
                stop.setTeamAbbr(s.teamAbbr());
                stop.setCity(s.city());
                stop.setState(s.state());
                stop.setLat(s.lat());
                stop.setLng(s.lng());
                stop.setStopOrder(s.stopOrder());
                stop.setVisited(s.visited());
                trip.getStops().add(stop);
            }
        }

        return toDto(tripRepository.save(trip));
    }

    @Transactional
    public void deleteTrip(AppUser user) {
        tripRepository.findFirstByUser(user).ifPresent(tripRepository::delete);
    }

    private TripDto toDto(Trip trip) {
        List<StopDto> stops = trip.getStops().stream()
            .map(s -> new StopDto(s.getId(), s.getVenueId(), s.getVenueName(),
                s.getTeamName(), s.getTeamAbbr(), s.getCity(), s.getState(),
                s.getLat(), s.getLng(), s.getStopOrder(), Boolean.TRUE.equals(s.getVisited())))
            .toList();
        return new TripDto(trip.getId(), trip.getName(), stops);
    }
}
