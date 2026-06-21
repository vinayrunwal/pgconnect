package com.pgconnect.api.service;

import com.pgconnect.api.dto.request.PropertyRequest;
import com.pgconnect.api.dto.response.PropertyResponse;
import com.pgconnect.api.entity.Property;
import com.pgconnect.api.entity.PropertyImage;
import com.pgconnect.api.entity.Room;
import com.pgconnect.api.entity.User;
import com.pgconnect.api.entity.enums.Role;
import com.pgconnect.api.entity.enums.GenderType;
import com.pgconnect.api.entity.enums.SharingType;
import com.pgconnect.api.repository.PropertyRepository;
import com.pgconnect.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    @Transactional
    public PropertyResponse createProperty(PropertyRequest request, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new RuntimeException("Owner not found"));

        if (owner.getRole() != Role.OWNER && owner.getRole() != Role.ADMIN) {
            throw new RuntimeException("Only owners can create properties");
        }

        Property property = Property.builder()
                .owner(owner)
                .title(request.getTitle())
                .description(request.getDescription())
                .location(request.getLocation())
                .city(request.getCity())
                .rent(request.getRent())
                .genderType(resolveGenderType(request))
                .occupancyType(resolveOccupancyType(request))
                .available(request.getAvailable() != null ? request.getAvailable() : true)
                .build();

        applyImages(property, request);
        applyRooms(property, request);

        return toResponse(propertyRepository.save(property));
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> getAllProperties() {
        return propertyRepository.findByAvailableTrue().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PropertyResponse getPropertyById(UUID id) {
        return toResponse(findProperty(id));
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> getPropertiesByOwner(UUID ownerId) {
        return propertyRepository.findByOwnerId(ownerId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> getMyProperties(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new RuntimeException("Owner not found"));

        return propertyRepository.findByOwnerId(owner.getId()).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public PropertyResponse updateProperty(UUID id, PropertyRequest request, String ownerEmail) {
        Property property = findProperty(id);
        ensureCanManage(property, ownerEmail);

        property.setTitle(request.getTitle());
        property.setDescription(request.getDescription());
        property.setLocation(request.getLocation());
        property.setCity(request.getCity());
        property.setRent(request.getRent());
        property.setGenderType(resolveGenderType(request));
        property.setOccupancyType(resolveOccupancyType(request));
        property.setAvailable(request.getAvailable() != null ? request.getAvailable() : true);

        property.getImages().clear();
        property.getRooms().clear();
        applyImages(property, request);
        applyRooms(property, request);

        return toResponse(propertyRepository.save(property));
    }

    @Transactional
    public void deleteProperty(UUID id, String ownerEmail) {
        Property property = findProperty(id);
        ensureCanManage(property, ownerEmail);
        propertyRepository.delete(property);
    }

    private Property findProperty(UUID id) {
        return propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found"));
    }

    private void ensureCanManage(Property property, String ownerEmail) {
        User user = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        boolean ownerMatches = property.getOwner().getId().equals(user.getId());
        if (!ownerMatches && user.getRole() != Role.ADMIN) {
            throw new RuntimeException("You can only manage your own properties");
        }
    }

    private GenderType resolveGenderType(PropertyRequest request) {
        String value = firstNonBlank(request.getGenderType(), request.getOccupancyType());
        if (value == null) {
            throw new RuntimeException("Property gender/occupancy type is required");
        }

        try {
            return GenderType.valueOf(value.trim().toUpperCase(Locale.ROOT).replace("-", ""));
        } catch (IllegalArgumentException ex) {
            throw new RuntimeException("Invalid gender/occupancy type: " + value);
        }
    }

    private String resolveOccupancyType(PropertyRequest request) {
        String value = firstNonBlank(request.getOccupancyType(), request.getGenderType());
        if (value == null) {
            throw new RuntimeException("Property occupancy type is required");
        }
        return value.trim().toLowerCase(Locale.ROOT);
    }

    private String firstNonBlank(String first, String second) {
        if (first != null && !first.isBlank()) {
            return first;
        }
        if (second != null && !second.isBlank()) {
            return second;
        }
        return null;
    }

    private void applyImages(Property property, PropertyRequest request) {
        List<String> imageUrls = new ArrayList<>();
        if (request.getImages() != null) {
            imageUrls.addAll(request.getImages());
        }
        if (request.getImageUrl() != null && !request.getImageUrl().isBlank() && !imageUrls.contains(request.getImageUrl())) {
            imageUrls.add(0, request.getImageUrl());
        }

        imageUrls.stream()
                .filter(url -> url != null && !url.isBlank())
                .distinct()
                .map(url -> PropertyImage.builder()
                        .property(property)
                        .imageUrl(url)
                        .build())
                .forEach(property.getImages()::add);
    }

    private void applyRooms(Property property, PropertyRequest request) {
        if (request.getRooms() == null) {
            return;
        }

        request.getRooms().stream()
                .filter(room -> room.getSharingType() != null && !room.getSharingType().isBlank())
                .map(room -> {
                    Integer availableBeds = room.getAvailableBeds() != null ? room.getAvailableBeds() : 1;
                    Integer totalBeds = room.getTotalBeds() != null ? room.getTotalBeds() : availableBeds;
                    Double rent = room.getRent() != null ? room.getRent() : request.getRent();

                    return Room.builder()
                            .property(property)
                            .sharingType(resolveSharingType(room.getSharingType()))
                            .totalBeds(totalBeds)
                            .availableBeds(availableBeds)
                            .rent(rent)
                            .build();
                })
                .forEach(property.getRooms()::add);
    }

    private SharingType resolveSharingType(String value) {
        try {
            return SharingType.valueOf(value.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            return SharingType.OTHER;
        }
    }

    private PropertyResponse toResponse(Property property) {
        List<String> images = property.getImages() == null
                ? Collections.emptyList()
                : property.getImages().stream()
                        .map(PropertyImage::getImageUrl)
                        .collect(Collectors.toList());

        String imageUrl = images.isEmpty()
                ? "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&auto=format&fit=crop"
                : images.get(0);

        return PropertyResponse.builder()
                .id(property.getId())
                .title(property.getTitle())
                .name(property.getTitle())
                .description(property.getDescription())
                .location(property.getLocation())
                .city(property.getCity())
                .rent(property.getRent())
                .pricePerMonth(property.getRent())
                .genderType(property.getGenderType().name())
                .occupancyType(property.getOccupancyType())
                .available(property.getAvailable())
                .createdAt(property.getCreatedAt())
                .imageUrl(imageUrl)
                .images(images.isEmpty() ? List.of(imageUrl) : images)
                .amenities(Collections.emptyList())
                .rooms(toRoomResponses(property))
                .owner(PropertyResponse.OwnerDto.builder()
                        .id(property.getOwner().getId())
                        .name(property.getOwner().getFullName())
                        .email(property.getOwner().getEmail())
                        .phone(property.getOwner().getPhone())
                        .build())
                .rating(0.0)
                .reviewCount(0)
                .verified(true)
                .build();
    }

    private List<PropertyResponse.RoomDto> toRoomResponses(Property property) {
        if (property.getRooms() == null) {
            return Collections.emptyList();
        }

        return property.getRooms().stream()
                .map(room -> PropertyResponse.RoomDto.builder()
                        .id(room.getId())
                        .sharingType(room.getSharingType().name().toLowerCase(Locale.ROOT))
                        .pricePerMonth(room.getRent())
                        .availableCount(room.getAvailableBeds())
                        .totalBeds(room.getTotalBeds())
                        .build())
                .collect(Collectors.toList());
    }
}
