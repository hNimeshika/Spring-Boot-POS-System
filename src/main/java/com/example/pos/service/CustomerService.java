package com.example.pos.service;

import com.example.pos.dto.CustomerRequest;
import com.example.pos.entity.Customer;
import java.util.List;

public interface CustomerService {
    List<Customer> findAll();
    Customer create(CustomerRequest request);
}
