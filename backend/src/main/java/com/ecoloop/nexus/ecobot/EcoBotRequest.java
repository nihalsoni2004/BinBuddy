package com.ecoloop.nexus.ecobot;

import java.util.List;

public record EcoBotRequest(String question, List<Turn> history) {
    public record Turn(String role, String text) {}
}
