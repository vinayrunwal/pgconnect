package com.pgconnect.api.repository;

import com.pgconnect.api.entity.PropertyImage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface PropertyImageRepository extends JpaRepository<PropertyImage, UUID> {
}
