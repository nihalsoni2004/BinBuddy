package com.ecoloop.nexus.citizen;

import java.time.LocalDateTime;

/**
 * Safe, flat view of a Citizen for admin listing.
 * Deliberately excludes the password hash.
 */
public class CitizenResponse {

    private Integer citizenId;
    private String name;
    private String email;
    private String mobile;
    private String address;
    private LocalDateTime createdAt;

    public static CitizenResponse fromEntity(Citizen c) {
        CitizenResponse r = new CitizenResponse();
        r.citizenId = c.getCitizenId();
        r.name = c.getName();
        r.email = c.getEmail();
        r.mobile = c.getMobile();
        r.address = c.getAddress();
        r.createdAt = c.getCreatedAt();
        return r;
    }

    public Integer getCitizenId() { return citizenId; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getMobile() { return mobile; }
    public String getAddress() { return address; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
