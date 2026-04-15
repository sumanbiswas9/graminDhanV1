package com.gramindhan.repository;

import com.gramindhan.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BookingRepository extends JpaRepository<Booking, UUID> {

    List<Booking> findBySessionId(UUID sessionId);

    Optional<Booking> findByIdAndSessionId(UUID bookingId, UUID sessionId);

    @Query("SELECT b.status, COUNT(b) FROM Booking b GROUP BY b.status")
    List<Object[]> getBookingFunnel();

    @Query("SELECT b.abandonedAtStep, COUNT(b) FROM Booking b WHERE b.status = 'abandoned' GROUP BY b.abandonedAtStep ORDER BY b.abandonedAtStep")
    List<Object[]> getDropOffAnalysis();

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.status = 'confirmed'")
    long countConfirmedBookings();
}
