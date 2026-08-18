package com.ballpark.api.repository;

import com.ballpark.api.model.entity.AppUser;
import com.ballpark.api.model.entity.Trip;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface TripRepository extends JpaRepository<Trip, UUID> {
    Optional<Trip> findFirstByUser(AppUser user);
}
