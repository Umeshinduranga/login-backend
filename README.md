:

# Login Backend API

A layered Node.js + Express backend using MySQL and JSON Web Tokens (JWT) for secure authentication. Built for the CX LaunchPad Backend Development Assignment 01.

---

## Contents
- Prerequisites
- Setup
- Database schema
- Running the server
- API endpoints
- Examples
- Environment variables
- Troubleshooting
- Contributing
- License

---

##  Prerequisites
- Node.js (LTS recommended)  
- MySQL Server (e.g., XAMPP, MySQL Workbench)  
- API client (Postman, Insomnia, or Thunder Client)

---

##  Setup

1. Install dependencies
```bash
npm install
```

2. Configure environment variables  
- Copy .env.example to .env and update values (set `JWT_SECRET`, DB credentials, etc.).  
- If using XAMPP with no DB password, leave `DB_PASSWORD` empty.

3. Database setup  
Run the following SQL to create the database and `users` table (adjust `DB_NAME` in .env if needed):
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

---

##  Running the server

- Development (with nodemon if configured):
```bash
npm run dev
```

- Production:
```bash
npm start
```

The entry file is server.js. The server listens on `PORT` from .env (example `5000`).

---

##  API Endpoints

Base path: `/api/auth`

1. Register a user  
- Method: `POST`  
- Path: `/api/auth/register`  
- Headers: `Content-Type: application/json`  
- Body:
```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "Password123"
}
```

2. Login  
- Method: `POST`  
- Path: `/api/auth/login`  
- Headers: `Content-Type: application/json`  
- Body:
```json
{
  "email": "test@example.com",
  "password": "Password123"
}
```
- Response: JSON containing a JWT token on success.

3. Get profile (protected)  
- Method: `GET`  
- Path: `/api/auth/profile`  
- Headers:
  - `Authorization: Bearer <JWT_TOKEN>`

---

## Example curl requests

Register:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"Password123"}'
```

Login:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Password123"}'
```

Protected:
```bash
curl -H "Authorization: Bearer <TOKEN>" http://localhost:5000/api/auth/profile
```

---

## Environment variables
Use .env.example as a template and set values in .env:
- `PORT` (e.g., 5000)  
- `DB_HOST`  
- `DB_PORT`  
- `DB_USER`  
- `DB_PASSWORD`  
- `DB_NAME` (e.g., `login_backend`)  
- `JWT_SECRET` (use a secure random string)  
- `JWT_EXPIRES_IN` (e.g., `1h`)

---

## Troubleshooting
- Database connection errors: verify `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` and ensure MySQL is running.  
- Token errors: ensure `JWT_SECRET` in .env matches the secret used to sign tokens; restart server after changes.  
- Port in use: change `PORT` in .env.

---

## License
No license specified. Add a `LICENSE` file if you intend to publish.

---

