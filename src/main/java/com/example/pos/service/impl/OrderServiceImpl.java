package com.example.pos.service.impl;

import com.example.pos.dto.OrderRequest;
import com.example.pos.entity.Customer;
import com.example.pos.entity.CustomerOrder;
import com.example.pos.entity.Item;
import com.example.pos.repository.CustomerRepository;
import com.example.pos.repository.ItemRepository;
import com.example.pos.repository.OrderRepository;
import com.example.pos.service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class OrderServiceImpl implements OrderService {
    private final OrderRepository orderRepository;
    private final CustomerRepository customerRepository;
    private final ItemRepository itemRepository;

    public OrderServiceImpl(OrderRepository orderRepository,
                            CustomerRepository customerRepository,
                            ItemRepository itemRepository) {
        this.orderRepository = orderRepository;
        this.customerRepository = customerRepository;
        this.itemRepository = itemRepository;
    }

    @Override
    public List<CustomerOrder> findAll() {
        return orderRepository.findAllByOrderByIdDesc();
    }

    @Override
    @Transactional
    public CustomerOrder create(OrderRequest request) {
        Customer customer = customerRepository.findById(request.customerId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));

        Item item = itemRepository.findById(request.itemId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));

        if (item.getStock() < request.quantity()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Not enough stock available");
        }

        item.setStock(item.getStock() - request.quantity());
        itemRepository.save(item);

        BigDecimal total = item.getPrice()
            .multiply(BigDecimal.valueOf(request.quantity()))
            .setScale(2, RoundingMode.HALF_UP);

        return orderRepository.save(new CustomerOrder(
            customer, item, request.quantity(), item.getPrice(), total
        ));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        CustomerOrder order = orderRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        Item item = itemRepository.findById(order.getItem().getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));

        item.setStock(item.getStock() + order.getQuantity());
        itemRepository.save(item);
        orderRepository.delete(order);
    }
}
