package com.ecoloop.nexus.collection.dto;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class CollectionDetailRequest {
	@NotNull(message = "Booking ID is required")
    private Long bookingId;

    @NotBlank(message = "Waste type is required")
    private String wasteType;

    @NotNull(message = "Weight is required")
    @DecimalMin(value = "0.1", message = "Weight must be greater than 0")
    private BigDecimal wasteWeightKg;

    private String notes;

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }

    public String getWasteType() { return wasteType; }
    public void setWasteType(String wasteType) { this.wasteType = wasteType; }

    public BigDecimal getWasteWeightKg() { return wasteWeightKg; }
    public void setWasteWeightKg(BigDecimal wasteWeightKg) { this.wasteWeightKg = wasteWeightKg; }
    
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
