package com.example.pos.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "customers")
public class Customer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String name;

    // phone is retained for compatibility with the earlier database version.
    @Column(nullable = true)
    private String phone;

    @Column(nullable = true)
    private String address;

    public Customer() {}
    public Customer(String name, String address) {
        this.name = name;
        this.address = address;
        this.phone = address;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getAddress() { return address != null ? address : phone; }
    public String getPhone() { return phone; }
    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setAddress(String address) { this.address = address; }
    public void setPhone(String phone) { this.phone = phone; }
}
