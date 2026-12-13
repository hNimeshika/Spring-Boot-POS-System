package com.example.pos.service;

import com.example.pos.dto.ItemRequest;
import com.example.pos.entity.Item;
import java.util.List;

public interface ItemService {
    List<Item> findAll();
    Item create(ItemRequest request);
    Item update(Long id, ItemRequest request);
    void delete(Long id);
}
