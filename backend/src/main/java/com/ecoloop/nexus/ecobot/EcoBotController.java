package com.ecoloop.nexus.ecobot;

import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/ecobot")
public class EcoBotController {
    private final EcoBotService service;

    public EcoBotController(EcoBotService service) {
        this.service = service;
    }

    @PostMapping("/chat")
    public Map<String, String> chat(Authentication authentication,
                                    @Valid @RequestBody EcoBotRequest request) {
        return Map.of("answer", service.answer(authentication, request));
    }
}
