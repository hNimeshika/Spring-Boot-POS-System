# Spring Boot POS System

A Point of Sale (POS) System developed using Spring Boot, Java, MySQL, HTML, CSS, and JavaScript.

This project is designed to manage customers, products, inventory, and sales through a simple and user-friendly interface.

## 🌐 Live Demo

**Live POS System:** [https://spring-boot-pos-system-production.up.railway.app](https://spring-boot-pos-system-production.up.railway.app)


## Features

- Dashboard with sales and business summaries
- Customer registration and management
- Item registration and management
- Inventory and stock management
- Order placement and processing
- Automatic stock updates after placing orders
- Recent orders overview
- Responsive dashboard interface

## Technologies Used

- **Backend:** Java 21, Spring Boot
- **Database:** MySQL
- **Frontend:** HTML, CSS, JavaScript
- **Build Tool:** Maven
- **Version Control:** Git and GitHub

## Project Structure

```text
Spring-Boot-POS-System/
├── database/
├── src/
│   └── main/
│       ├── java/com/example/pos/
│       │   ├── controller/
│       │   ├── dto/
│       │   ├── entity/
│       │   ├── exception/
│       │   ├── repository/
│       │   └── service/
│       └── resources/
│           ├── static/
│           └── application.properties
├── .gitignore
├── pom.xml
└── README.md
```

## Getting Started

### Prerequisites

- Java JDK 21
- MySQL Server
- Maven

### Installation

1. Clone the repository:

```bash
git clone https://github.com/hNimeshika/Spring-Boot-POS-System.git
```

2. Open the project directory:

```bash
cd Spring-Boot-POS-System
```

3. Create a MySQL database named `pos_system`.

4. Configure the following Windows Environment Variables:

```text
DB_USERNAME = root
DB_PASSWORD = your_mysql_password
```

5. Build the project:

```bash
mvn clean install
```

6. Run the application:

```bash
mvn spring-boot:run
```

7. Open your browser:

```text
http://localhost:8080
```

## Database

The application uses MySQL to store customer, item, and order information.

Database creation script: `database/create_database.sql`

## Future Improvements

- User authentication and authorization
- Sales reports and analytics
- Invoice generation
- Online deployment

## 📸 Application Screenshots

### Dashboard
![POS Dashboard](screenshots/dashboard.png)

## 👥 Group Members

### 1. H. Nimeshika
GitHub: [@hNimeshika](https://github.com/hNimeshika)

### 2. Osmi Thennakoon
GitHub: [@Osmi1110](https://github.com/Osmi1110)
