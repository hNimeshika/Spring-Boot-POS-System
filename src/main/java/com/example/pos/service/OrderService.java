package com.example.pos.service;

import com.example.pos.dto.OrderRequest;
import com.example.pos.entity.CustomerOrder;
import java.util.List;

public interface OrderService {
    List<CustomerOrder> findAll();
    CustomerOrder create(OrderRequest request);
    void delete(Long id);
}
