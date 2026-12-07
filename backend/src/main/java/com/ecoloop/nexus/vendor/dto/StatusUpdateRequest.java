package com.ecoloop.nexus.vendor.dto;

import com.ecoloop.nexus.common.BookingStatus;
import jakarta.validation.constraints.NotNull;

public class StatusUpdateRequest {
	@NotNull(message = "Status is required")
    private BookingStatus status;

    public BookingStatus getStatus() { return status; }
    public void setStatus(BookingStatus status) { this.status = status; }
}
