# Spring Boot POS System

A beginner-friendly Point of Sale portfolio project built with Spring Boot, Java 17, MySQL, HTML, CSS and JavaScript.

## Features
- Dashboard with customer, item, order and sales summaries
- Customer registration with customer name and address
- Item registration, stock overview, update and delete
- Order entry with multiple item rows in one checkout screen
- Stock decreases when an order is placed
- Recent order list and order summary
- Dark interface with green highlights and left navigation sidebar

## Project structure
```text
src/main/java/com/example/pos/
  controller/
  dto/
  entity/
  exception/
  repository/
  service/
    impl/
src/main/resources/
  static/
    css/style.css
    js/app.js
    index.html
  application.properties
```

## Setup
1. Install JDK 17+ and MySQL.
2. Create a database named `pos_system` (or allow the app to create it).
3. Open `src/main/resources/application.properties`.
4. Set your MySQL username and password.
5. Open the project in IntelliJ IDEA as a Maven project.
6. Run `PosSystemApplication.java`.
7. Open http://localhost:8080

## Note about multi-item checkout
The checkout screen allows adding several item rows. The current starter backend saves each row as an individual order record for the selected customer. This keeps the starter project simple while preserving stock tracking.
