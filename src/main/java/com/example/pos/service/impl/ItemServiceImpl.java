package com.example.pos.service.impl;

import com.example.pos.dto.ItemRequest;
import com.example.pos.entity.Item;
import com.example.pos.repository.ItemRepository;
import com.example.pos.service.ItemService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class ItemServiceImpl implements ItemService {
    private final ItemRepository repository;
    public ItemServiceImpl(ItemRepository repository) { this.repository = repository; }

    @Override
    public List<Item> findAll() { return repository.findAllByOrderByIdDesc(); }

    @Override
    public Item create(ItemRequest request) {
        return repository.save(new Item(request.name().trim(), request.price(), request.stock()));
    }

    @Override
    public Item update(Long id, ItemRequest request) {
        Item item = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));
        item.setName(request.name().trim());
        item.setPrice(request.price());
        item.setStock(request.stock());
        return repository.save(item);
    }

    @Override
    public void delete(Long id) {
        Item item = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));
        repository.delete(item);
    }
}
