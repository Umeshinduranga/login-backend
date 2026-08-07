# Login Backend API 

A layered Node.js + Express backend using MySQL and JSON Web Tokens (JWT) for secure authentication. Built for the CX LaunchPad Backend Development Assignment 01.

## Contents
- [Advanced Features](#advanced-features)
- [Prerequisites](#prerequisites)
- [Setup](#setup)
- [Database Schema](#database-schema)
- [Running the Server](#running-the-server)
- [API Endpoints](#api-endpoints)
- [Examples](#examples)
- [Environment Variables](#environment-variables)
- [Troubleshooting](#troubleshooting)
- [License](#license)

##  Advanced Features
- **Repository Pattern:** Clean architectural separation of database queries from business logic.
- **Refresh Tokens:** Dual-token system (15-min Access Token, 7-day Refresh Token).
- **Input Validation:** Strict `joi` validation enforcing secure data shapes during registration.
- **Rate Limiting:** `express-rate-limit` implementation blocking brute-force attacks (Max 5 attempts per 15 minutes).
- **Role-Based Access Control:** Custom middleware protecting admin-specific endpoints.

## Prerequisites
- Node.js (LTS recommended)
- MySQL Server (e.g., XAMPP, MySQL Workbench, Beekeeper Studio)
- API client (Postman, Insomnia, or Thunder Client)

## Setup

**1. Install dependencies**
```bash
npm install

```

**2. Configure environment variables**
Copy `.env.example` to `.env` and update values. You must now set both a `JWT_SECRET` and a `JWT_REFRESH_SECRET`. If using XAMPP with no DB password, leave `DB_PASSWORD` empty.

## Database Schema

Run the following SQL to create the database and users table (adjust `DB_NAME` in `.env` if needed):

```sql
CREATE DATABASE IF NOT EXISTS login_backend
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE login_backend;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(191) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
);

```

## Running the Server

**Development (with nodemon):**

```bash
npm run dev

```

**Production:**

```bash
npm start

```

The entry file is `server.js`. The server listens on the `PORT` specified in `.env` (default: 5000).

## API Endpoints

Base path: `/api/auth`

**1. Register a user** *(Joi Validation Active)*

* **Method:** POST
* **Path:** `/api/auth/register`
* **Headers:** `Content-Type: application/json`
* **Body:**
```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "Password123"
}

```



**2. Login** *(Rate Limiter Active)*

* **Method:** POST
* **Path:** `/api/auth/login`
* **Headers:** `Content-Type: application/json`
* **Body:**
```json
{
  "email": "test@example.com",
  "password": "Password123"
}

```


* **Response:** JSON containing a 15-minute `token` and a 7-day `refreshToken` on success.

**3. Get profile (protected)**

* **Method:** GET
* **Path:** `/api/auth/profile`
* **Headers:** `Authorization: Bearer <JWT_TOKEN>`

**4. Admin Dashboard (protected)** *(Role Check Active)*

* **Method:** GET
* **Path:** `/api/auth/admin-only`
* **Headers:** `Authorization: Bearer <JWT_TOKEN>`

## Examples

**Register:**

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"Password123"}'

```

**Login:**

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Password123"}'

```

**Protected Profile:**

```bash
curl -H "Authorization: Bearer <TOKEN>" http://localhost:5000/api/auth/profile

```

## Environment Variables

Use `.env.example` as a template and set values in `.env`:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=login_backend
JWT_SECRET=your_super_secret_access_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key
JWT_REFRESH_EXPIRES_IN=7d

```

## Troubleshooting

* **Database connection errors:** Verify `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` and ensure MySQL is running.
* **Token errors:** Ensure `JWT_SECRET` in `.env` matches the secret used to sign tokens; restart server after changes.
* **400 Bad Request on Register:** Ensure the email is formatted correctly and the password is at least 6 characters (Joi validation).
* **429 Too Many Requests on Login:** Wait 15 minutes. The rate limiter has blocked your IP after 5 failed attempts.
* **Port in use:** Change `PORT` in `.env`.

## License

No license specified.

---