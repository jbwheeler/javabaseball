package com.ballpark.api.model.entity;

import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "trip_stops")
public class TripStop {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "trip_id", nullable = false)
    private Trip trip;

    private Integer venueId;
    private String  venueName;
    private String  teamName;
    private String  teamAbbr;
    private String  city;
    private String  state;
    private Double  lat;
    private Double  lng;
    private Integer stopOrder;
    private Boolean visited;

    public TripStop() {}

    public UUID    getId()        { return id; }
    public Integer getVenueId()   { return venueId; }
    public String  getVenueName() { return venueName; }
    public String  getTeamName()  { return teamName; }
    public String  getTeamAbbr()  { return teamAbbr; }
    public String  getCity()      { return city; }
    public String  getState()     { return state; }
    public Double  getLat()       { return lat; }
    public Double  getLng()       { return lng; }
    public Integer getStopOrder() { return stopOrder; }
    public Boolean getVisited()   { return visited; }

    public void setTrip(Trip trip)          { this.trip = trip; }
    public void setVenueId(Integer v)       { this.venueId = v; }
    public void setVenueName(String v)      { this.venueName = v; }
    public void setTeamName(String v)       { this.teamName = v; }
    public void setTeamAbbr(String v)       { this.teamAbbr = v; }
    public void setCity(String v)           { this.city = v; }
    public void setState(String v)          { this.state = v; }
    public void setLat(Double v)            { this.lat = v; }
    public void setLng(Double v)            { this.lng = v; }
    public void setStopOrder(Integer v)     { this.stopOrder = v; }
    public void setVisited(Boolean v)       { this.visited = v; }
}
