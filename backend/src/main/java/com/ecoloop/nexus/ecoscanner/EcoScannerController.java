package com.ecoloop.nexus.ecoscanner;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/ecoscanner")
public class EcoScannerController {
    private static final long MAX_IMAGE_BYTES = 10L * 1024 * 1024;
    private final EcoScannerService scannerService;

    public EcoScannerController(EcoScannerService scannerService) {
        this.scannerService = scannerService;
    }

    @PostMapping(value = "/scan", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public JsonNode scan(@RequestParam("image") MultipartFile image) {
        if (image == null || image.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an image to scan");
        }
        if (image.getSize() > MAX_IMAGE_BYTES) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "Image must be 10 MB or smaller");
        }
        String type = image.getContentType();
        if (type == null || !(type.equalsIgnoreCase("image/jpeg")
                || type.equalsIgnoreCase("image/png") || type.equalsIgnoreCase("image/webp"))) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "Use a JPEG, PNG, or WebP image");
        }
        return scannerService.scan(image);
    }
}
