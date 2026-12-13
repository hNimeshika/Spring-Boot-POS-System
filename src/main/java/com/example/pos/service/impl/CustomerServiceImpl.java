package com.example.pos.service.impl;

import com.example.pos.dto.CustomerRequest;
import com.example.pos.entity.Customer;
import com.example.pos.repository.CustomerRepository;
import com.example.pos.service.CustomerService;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CustomerServiceImpl implements CustomerService {
    private final CustomerRepository repository;
    public CustomerServiceImpl(CustomerRepository repository) { this.repository = repository; }

    @Override
    public List<Customer> findAll() { return repository.findAllByOrderByIdDesc(); }

    @Override
    public Customer create(CustomerRequest request) {
        return repository.save(new Customer(request.name().trim(), request.address().trim()));
    }
}
