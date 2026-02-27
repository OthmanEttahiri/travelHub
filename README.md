# 🌍 TravelHub

> A web application for managing and booking transportation offers — flights and buses.

---

## 📋 Table of Contents

- [Overview](#overview)
- [User Roles & Features](#user-roles--features)
- [Reservation Rules](#reservation-rules)
- [Payment Integration](#payment-integration)
- [Test Data](#test-data)
- [Running the Application](#running-the-application)

---

## Overview

TravelHub allows companies to publish transportation offers and enables users to browse, reserve, and manage their bookings with options such as luggage and meal add-ons.

The platform supports five types of profiles:

| Role | Description |
|------|-------------|
| **Guest** | Unauthenticated visitor |
| **User** | Registered client |
| **Company Admin** | Full control over a company and its offers |
| **Company Member** | Can manage offers only |
| **Global Admin** | Platform-wide administration |

---

## User Roles & Features

### 👤 Guest (Not Connected)

**Can:**
- View available offers (flights and buses)
- Create an account

**Cannot:**
- Make reservations

---

### 🧳 User (Connected Client)

Registered users can reserve flights or buses with the following options:

- Number of seats
- Luggage option
- Meal option

**Additional capabilities:**
- Pay via PayPal (Sandbox)
- View, update, and cancel reservations

---

### 🏢 Company Admin

Company Admins have full control over their company's data:

- Register a company (flight or bus)
- Create, update, and delete offers
- Create, update, and delete company members (via the **+** button)

---

### 👷 Company Member

Company Members can:

- Create offers
- Update and delete **their own offers only**

> Members **cannot** manage other members, or offers created by other members.

---

### 🔧 Global Admin

The Global Admin has access to:

- An administrative dashboard
- Platform-wide statistics
- Data tables related to platform activity

---

## Reservation Rules

Total price is calculated based on:
- Number of seats selected
- Luggage option (if selected)
- Meal option (if selected)

**Updating a reservation:**
- Adding seats, luggage, or meals → the user pays only the **price difference**
- Removing luggage or meals → no additional payment required *(in a production environment, a refund system would be implemented)*

**Duplicate reservation:**
- If a user already has a reservation for the same offer (confirmed or cancelled) and attempts to book it again, the existing reservation will be **updated** with the newly selected options instead of creating a new one.

**Offer visibility:**
- Offers with a departure date in the past are **automatically hidden** and no longer visible to users.

**Seat availability:**
- If the number of available seats is less than the requested amount, the system blocks the reservation and displays an appropriate message.

---

## Payment Integration

Payments are handled via **PayPal Sandbox** for testing purposes.

| Field | Value |
|-------|-------|
| Email | `sb-jlmny48898461@personal.example.com` |
| Password | `z+R&W4O9` |

> ⚠️ This account is used **only** for testing the payment flow.

---

## Test Data

A `test.sql` file is included with pre-seeded data to simplify testing:

- Companies, Company Admins & Members
- Regular Users
- Offers & Reservations

All test accounts share the same password:

```
azerty
```

### Test Accounts

| Role | Email |
|------|-------|
| Global Admin | `travelhub-admin@gmail.com` |
| Company Admin | `airarabia-admin@gmail.com` |
| Company Admin | `flixbus-admin@gmail.com` |
| Company Admin | `blablacar-admin@gmail.com` |
| Company Member | `airarabia-member1@gmail.com` |
| User | `othmanettahiri2@gmail.com` |
| User | `othmantahiri9@gmail.com` |

> Additional accounts are available in `test.sql`.

---

## Running the Application

The application is fully containerized with **Docker**. No need to install Node.js, PostgreSQL, or npm dependencies manually.

### Requirements

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### Steps

From the root project directory, run:

```bash
docker compose up --build
```

The application and database will start automatically.

---