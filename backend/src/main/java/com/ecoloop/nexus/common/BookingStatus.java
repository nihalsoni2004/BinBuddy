package com.ecoloop.nexus.common;

/**
 * Canonical booking lifecycle for the whole system.
 * Single source of truth shared by Citizen, Vendor, and Admin modules.
 *
 * Flow: PENDING -> CONFIRMED -> IN_PROGRESS -> COMPLETED
 *       (CANCELLED is reachable from PENDING)
 */
public enum BookingStatus {
    PENDING,
    CONFIRMED,
    IN_PROGRESS,
    COMPLETED,
    CANCELLED
}
