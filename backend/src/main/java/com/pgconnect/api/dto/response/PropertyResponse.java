package com.pgconnect.api.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
public class PropertyResponse {
    private UUID id;
    private String title;
    private String name;
    private String description;
    private String location;
    private String city;
    private Double rent;
    private Boolean available;
    private LocalDateTime createdAt;

    @JsonProperty("price_per_month")
    private Double pricePerMonth;

    private String genderType;

    @JsonProperty("occupancy_type")
    private String occupancyType;

    @JsonProperty("image_url")
    private String imageUrl;

    private List<String> images;
    private List<String> amenities;
    private List<RoomDto> rooms;
    private OwnerDto owner;

    private Double rating;

    @JsonProperty("review_count")
    private Integer reviewCount;

    @JsonProperty("is_verified")
    private Boolean verified;

    @Data
    @Builder
    public static class OwnerDto {
        private UUID id;
        private String name;
        private String email;
        private String phone;
    }

    @Data
    @Builder
    public static class RoomDto {
        private UUID id;

        @JsonProperty("sharing_type")
        private String sharingType;

        @JsonProperty("price_per_month")
        private Double pricePerMonth;

        @JsonProperty("available_count")
        private Integer availableCount;

        @JsonProperty("total_beds")
        private Integer totalBeds;
    }
}
