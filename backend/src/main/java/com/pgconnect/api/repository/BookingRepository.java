package com.pgconnect.api.repository;

import com.pgconnect.api.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.UUID;

public interface BookingRepository extends JpaRepository<Booking, UUID> {
    List<Booking> findByTenantId(UUID tenantId);
    
    @Query("SELECT b FROM Booking b WHERE b.property.owner.id = :ownerId")
    List<Booking> findByOwnerId(UUID ownerId);
    
    List<Booking> findByPropertyId(UUID propertyId);
}
