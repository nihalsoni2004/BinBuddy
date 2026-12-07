package com.ecoloop.nexus.ecoscanner;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

@Service
public class EcoScannerService {
    private final ObjectMapper objectMapper;

    public EcoScannerService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Value("${ecoscanner.service-url:http://127.0.0.1:8090}")
    private String scannerServiceUrl;

    public JsonNode scan(MultipartFile image) {
        HttpURLConnection connection = null;
        try {
            connection = (HttpURLConnection) new URL(scannerServiceUrl + "/scan").openConnection();
            byte[] imageBytes = image.getBytes();
            connection.setRequestMethod("POST");
            connection.setConnectTimeout(5_000);
            connection.setReadTimeout((int) Duration.ofSeconds(120).toMillis());
            connection.setDoOutput(true);
            connection.setRequestProperty("Content-Type", image.getContentType());
            connection.setFixedLengthStreamingMode(imageBytes.length);
            try (var output = connection.getOutputStream()) {
                output.write(imageBytes);
            }

            int status = connection.getResponseCode();
            InputStream responseStream = status >= 400
                    ? connection.getErrorStream()
                    : connection.getInputStream();
            String responseBody;
            if (responseStream == null) {
                responseBody = "";
            } else {
                try (responseStream) {
                    responseBody = new String(responseStream.readAllBytes(), StandardCharsets.UTF_8);
                }
            }
            if (status < 200 || status >= 300) {
                String detail = responseBody.strip();
                if (detail.length() > 240) detail = detail.substring(0, 240);
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                        "EcoScanner model request failed (HTTP " + status + ")"
                                + (detail.isEmpty() ? "" : ": " + detail));
            }
            JsonNode response = objectMapper.readTree(responseBody);
            if (response == null) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "EcoScanner returned no result");
            }
            return response;
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "EcoScanner returned an invalid response");
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "EcoScanner model service is not running at " + scannerServiceUrl
                            + ". Start it and try again.");
        } finally {
            if (connection != null) connection.disconnect();
        }
    }
}
