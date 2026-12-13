package com.example.pos.dto;

import jakarta.validation.constraints.NotBlank;

public record CustomerRequest(
    @NotBlank(message = "Customer name is required") String name,
    @NotBlank(message = "Customer address is required") String address
) {}
