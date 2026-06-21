package com.pgconnect.api.repository;

import com.pgconnect.api.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface ReviewRepository extends JpaRepository<Review, UUID> {
    List<Review> findByPropertyId(UUID propertyId);
}
