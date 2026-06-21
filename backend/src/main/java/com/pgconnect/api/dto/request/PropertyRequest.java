package com.pgconnect.api.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class PropertyRequest {
    @JsonAlias("name")
    private String title;

    private String description;

    @JsonAlias("address")
    private String location;

    private String city;

    @JsonAlias({"price_per_month", "price"})
    private Double rent;

    private String genderType;

    @JsonAlias("occupancy_type")
    private String occupancyType;

    private Boolean available;

    @JsonAlias("image_url")
    private String imageUrl;

    private List<String> images;

    private List<RoomRequest> rooms;

    @Data
    public static class RoomRequest {
        @JsonAlias("sharing_type")
        private String sharingType;

        @JsonAlias({"price_per_month", "price"})
        private Double rent;

        @JsonAlias({"available_count", "count"})
        private Integer availableBeds;

        @JsonAlias("total_beds")
        private Integer totalBeds;
    }
}
