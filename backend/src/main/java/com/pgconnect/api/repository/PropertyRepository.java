package com.pgconnect.api.repository;

import com.pgconnect.api.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import java.util.List;
import java.util.UUID;

public interface PropertyRepository extends JpaRepository<Property, UUID>, JpaSpecificationExecutor<Property> {
    List<Property> findByOwnerId(UUID ownerId);
    List<Property> findByAvailableTrue();
}
