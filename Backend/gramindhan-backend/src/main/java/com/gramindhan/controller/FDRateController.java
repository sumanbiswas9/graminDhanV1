package com.gramindhan.controller;

import com.gramindhan.dto.*;
import com.gramindhan.service.FDRateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/fd-rates")
@RequiredArgsConstructor
@Tag(name = "FD Rates", description = "FD rate queries and maturity calculation")
public class FDRateController {

    private final FDRateService fdRateService;

    @GetMapping
    @Operation(summary = "Get all FD rates with optional city/tenor filters")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAllRates(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Integer tenor,
            @RequestParam(defaultValue = "rate_desc") String sortBy
    ) {
        List<FDRateResponseDTO> rates = fdRateService.getAllRates(city, tenor, sortBy);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("rates", rates)));
    }

    @GetMapping("/bank/{bankId}")
    @Operation(summary = "Get all rates for a specific bank")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRatesByBank(@PathVariable String bankId) {
        List<FDRateResponseDTO> rates = fdRateService.getRatesByBank(bankId);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("rates", rates)));
    }

    @PostMapping("/calculate")
    @Operation(summary = "Calculate FD maturity")
    public ResponseEntity<ApiResponse<MaturityCalculationResponseDTO>> calculateMaturity(
            @Valid @RequestBody MaturityCalculationRequestDTO request
    ) {
        MaturityCalculationResponseDTO result = fdRateService.calculate(request);
        return ResponseEntity.ok(ApiResponse.ok(result));
    }
}
