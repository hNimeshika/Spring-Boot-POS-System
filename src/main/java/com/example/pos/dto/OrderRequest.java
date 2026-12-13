package com.example.pos.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record OrderRequest(
    @NotNull(message = "Select a customer") Long customerId,
    @NotNull(message = "Select an item") Long itemId,
    @NotNull @Min(value = 1, message = "Quantity must be at least 1") Integer quantity
) {}
