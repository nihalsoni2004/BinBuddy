package com.ecoloop.nexus.config;

import com.ecoloop.nexus.common.security.JwtFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtFilter jwtFilter;

    /**
     * Browser origins allowed to call this API.
     *
     * Previously hardcoded to localhost, which meant a deployed frontend was
     * blocked by CORS on every request — the app would load and then fail on
     * each API call with nothing obviously wrong in the backend logs.
     *
     * Set app.cors.allowed-origins (or the CORS_ALLOWED_ORIGINS environment
     * variable) to a comma-separated list, e.g.
     *   CORS_ALLOWED_ORIGINS=https://ecoloop-nexus.vercel.app
     *
     * The default keeps every local dev port working with no configuration.
     *
     * Note these must be exact origins, not wildcards: allowCredentials(true)
     * and "*" are incompatible per the CORS spec, and the browser will reject
     * the response.
     */
    @Value("${app.cors.allowed-origins:http://localhost:5173,http://localhost:3000,http://localhost:3001,http://localhost:3002}")
    private String[] allowedOrigins;

    public SecurityConfig(JwtFilter jwtFilter) {
        this.jwtFilter = jwtFilter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // ---- Public endpoints (no login needed) ----
                .requestMatchers(
                    "/api/citizens/register",
                    "/api/citizens/login",
                    "/api/vendors/register",
                    "/api/vendors/login",
                    "/api/admin/login",
                    "/api/auth/login",
                    "/api/health",
                    "/api/categories"
                ).permitAll()
                // ---- Admin-only endpoints ----
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                // ---- Everything else requires a valid JWT ----
                .anyRequest().authenticated()
            )
            
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // CORS — allow our React frontend (Vite on 5173) and CRA ports to call this backend
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(allowedOrigins));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}