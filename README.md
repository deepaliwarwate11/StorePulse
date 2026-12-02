# StorePulse — Role-Based Store Rating and Management System

StorePulse is a full-stack web application built for the **Emicon Full Stack Intern Coding Challenge V1.1**. It enables registered users to discover stores and submit/modify 1–5 star ratings, store owners to monitor customer ratings for their assigned store, and system administrators to manage users, store owners, stores, and platform statistics.

## Features by User Role

### System Administrator (`ADMIN`)
- Dynamic dashboard displaying total registered users (all roles), total stores, and total submitted rating records.
- Create accounts for `USER`, `STORE_OWNER`, and `ADMIN` roles.
- Search, filter (name, email, address, role), sort, paginate, and inspect user details (including assigned store metrics for store owners).
- Register new stores assigned to eligible `STORE_OWNER` accounts (enforcing a 1:1 store-to-owner relationship).
- Search, filter, sort, and inspect registered stores and their overall ratings.

### Normal User (`USER`)
- Public registration enforcing strict field validations (20–60 character names, normalized email, address up to 400 chars, password complexity).
- Discover registered stores with search by store name/address, sorting by store name or overall rating, and pagination.
- Submit and modify integer 1–5 star ratings via an accessible interactive star rating modal with instant average recalculation.
- View and update personal submitted ratings via the **My Ratings** page.
- Change account password (automatically invalidating prior session tokens).

### Store Owner (`STORE_OWNER`)
- Dedicated dashboard displaying assigned store details, dynamic average rating (`Not rated yet` when zero ratings exist), and total ratings received.
- Searchable, sortable, and paginated customer ratings table scoped strictly on the server to the authenticated owner's assigned store.
- Change account password.

## Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, React Context API
- **Backend:** Node.js, Express.js, `node-postgres` (`pg`), `bcrypt`, `jsonwebtoken`, `express-validator`, `helmet`, `cors`, `cookie-parser`, `express-rate-limit`
- **Database:** PostgreSQL (`storepulse_db`)
- **Testing & Quality:** Vitest, Supertest, ESLint, Prettier, Postman

## System Architecture

```mermaid
flowchart LR
    Browser["React + Vite Frontend<br/>(Port 5173 / Static Dist)"] -->|"/api/* (HTTP-only JWT + X-CSRF-Token)"| API["Express.js REST API<br/>(Port 5000)"]
    API -->|"Validation & RBAC Middleware"| Services["Controllers & Services"]
    Services -->|"Parameterized SQL (pg Pool)"| DB[("PostgreSQL<br/>storepulse_db")]
```

## Database Design

```mermaid
erDiagram
    USERS ||--o| STORES : "owns (1:1 via owner_id)"
    USERS ||--o{ RATINGS : "submits (1:N)"
    STORES ||--o{ RATINGS : "receives (1:N)"

    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash
        varchar address
        varchar role
        int token_version
        timestamptz created_at
        timestamptz updated_at
    }

    STORES {
        int id PK
        varchar name
        varchar email
        varchar address
        int owner_id FK, UK
        timestamptz created_at
        timestamptz updated_at
    }

    RATINGS {
        int id PK
        int user_id FK
        int store_id FK
        smallint rating
        timestamptz created_at
        timestamptz updated_at
    }
```

See [`database/schema.sql`](./database/schema.sql) for full schema constraints and indexing details.

## Prerequisites

- **Node.js** v18+ (tested with v22.15.0) and **npm** v9+
- **PostgreSQL** 15+ running locally

## Installation & Database Setup

1. **Install dependencies**
   ```bash
   npm run install:all
   ```

2. **Create PostgreSQL database**
   ```sql
   CREATE DATABASE storepulse_db;
   ```

3. **Configure environment variables**
   - Copy `backend/.env.example` to `backend/.env` and update `DB_PASSWORD` and `JWT_SECRET`.
   - Copy `frontend/.env.example` to `frontend/.env` (default `/api` uses Vite's dev proxy).

4. **Initialize schema and seed demo data**
   ```bash
   npm run init-db --prefix backend
   npm run seed --prefix backend
   ```

## Demo Credentials (Development Only)

> **Important:** The credentials below are strictly for local development and evaluation after running the seed script.

| Role | Email | Password |
| :--- | :--- | :--- |
| System Administrator | `admin@storepulse.example` | `Admin@123` |
| Normal User | `user@storepulse.example` | `User@123` |
| Store Owner | `owner@storepulse.example` | `Owner@123` |

Additional seeded accounts: `owner2@storepulse.example`, `owner3@storepulse.example` (`Owner@123`), and `user2@storepulse.example` through `user5@storepulse.example` (`User@123`).

## Running the Application

Start backend and frontend in separate terminals:

```bash
# Terminal 1 – Express API server (http://localhost:5000)
npm run dev:backend

# Terminal 2 – Vite React dev server (http://localhost:5173)
npm run dev:frontend
```

For production build:
```bash
npm run build:frontend
NODE_ENV=production npm start --prefix backend
```

## Postman Collection

- Importable Postman collection: [`postman/StorePulse.postman_collection.json`](./postman/StorePulse.postman_collection.json)

## Testing

Run backend automated integration tests (against `storepulse_db`, configured via `DB_NAME` in `backend/.env`):
```bash
npm test --prefix backend
```
> Note: The integration suite resets and re-seeds `storepulse_db` before executing. Run `npm run seed --prefix backend` afterward if you want to restore clean initial demo data.

Run ESLint checks:
```bash
npm run lint
```

Integration tests are defined in [`backend/tests/integration.test.js`](./backend/tests/integration.test.js).

## Design Decisions & Assumptions

| Requirement Ambiguity | Implementation Decision |
| :--- | :--- |
| How store owners are created | Administrator creates `STORE_OWNER` accounts via **Add User** |
| Number of stores per owner | One store per `STORE_OWNER` (`UNIQUE (owner_id)` in `stores`) |
| Multiple ratings from the same user | One rating per user per store (`UNIQUE (user_id, store_id)` in `ratings`) |
| Store without ratings | Displays `"Not rated yet"` instead of `0` |
| Rating average storage | Calculated dynamically using SQL `AVG(rating)` and `COUNT(id)` (no redundant column) |
| Store-specific validation | Applies the common form validation rules (name 20–60 chars, valid lowercase email, address 1–400 chars) |

Additional technical notes:
- **CSRF Protection with HTTP-Only Cookies:** Authentication JWTs reside in `HttpOnly` cookies (`storepulse_token`), paired with a readable `XSRF-TOKEN` cookie and `X-CSRF-Token` header verification on state-changing requests.
- **Session Invalidation:** Changing a password increments `users.token_version` in PostgreSQL, invalidating all previously issued JWTs.

## Known Limitations

- Password reset via email is out of scope; users change passwords while authenticated via **Change Password**.
- Deleting users, stores, or ratings is intentionally omitted (`ON DELETE RESTRICT`) in accordance with assignment scope.
