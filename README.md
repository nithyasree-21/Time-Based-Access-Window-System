# Time-Based Access Window System (FSD-36)

A full-stack MERN application that allows administrators to grant users access only within a defined time window. All access checks validate against current server time and enforce role-based access control (RBAC) with database persistence in MongoDB.

## Live Links & Repositories

| Resource | Link |
| :--- | :--- |
| **Live Frontend (Vercel)** | https://time-based-access-window-system-fro-nine.vercel.app |
| **Live Backend (Render)** | https://time-based-access-window-system-zjso.onrender.com |
| **Frontend GitHub Repository** | https://github.com/nithyasree-21/Time-Based-Access-Window-System-Frontend |
| **Backend GitHub Repository** | https://github.com/nithyasree-21/Time-Based-Access-Window-System |

## Project Overview

The system enforces a strict time-based access policy: **users can access protected resources only within their assigned start and end timestamps**. Attempts outside the assigned window (or with no assigned window) are denied and recorded in the database for audit tracking.

**Key Features:**
- JWT-based authentication for registration and login
- Role-based access control (`USER` and `ADMIN`)
- Protected backend APIs verified using server time
- Admin interface to assign or update user access windows
- Persistent audit logging (`GRANTED` / `DENIED`) for access attempts
- Responsive React + Vite dashboards tailored to each role

## Tech Stack

- **Frontend:** React, Vite, CSS, Fetch API
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas with Mongoose
- **Authentication:** JSON Web Tokens (JWT)
- **Deployment:** Vercel (Frontend), Render (Backend)

## User Roles & Permissions

| Role | Permissions |
| :--- | :--- |
| **USER** | Register and log in, view current access status, view assigned start/end time window, refresh server-side access check |
| **ADMIN** | Register (with admin registration key) and log in, assign/update access start and end timestamps for users, view all `GRANTED` / `DENIED` access logs |

## API Endpoints

**Base URL:** `https://time-based-access-window-system-zjso.onrender.com`

| Method | Endpoint | Auth / Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Root health-check endpoint |
| `POST` | `/api/auth/register` | Public | Register a new `USER` or `ADMIN` (requires `adminKey` for `ADMIN`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return a JWT token and user details |
| `POST` | `/api/admin/access-window` | `ADMIN` (Bearer JWT) | Assign or update an access window (`userId`, `startTime`, `endTime` in ISO format) |
| `GET` | `/api/admin/access-logs` | `ADMIN` (Bearer JWT) | Retrieve all recorded access attempt logs (`GRANTED` / `DENIED`) |
| `GET` | `/api/user/check-access` | `USER` (Bearer JWT) | Validate current server time against the user's assigned access window |

### Example Request Bodies

**Register (`POST /api/auth/register`)**
```json
{
  "name": "Jane Doe",
  "email": "user@example.com",
  "password": "your_password",
  "role": "USER"
}
```
*(Include `"adminKey"` when registering with `"role": "ADMIN"`.)*

**Login (`POST /api/auth/login`)**
```json
{
  "email": "user@example.com",
  "password": "your_password"
}
```

**Assign Access Window (`POST /api/admin/access-window`)**
```json
{
  "userId": "<registered-user-id>",
  "startTime": "2026-12-19T04:00:00.000Z",
  "endTime": "2026-12-19T12:00:00.000Z"
}
```

## Database Collections (MongoDB)

- **`users`**: Stores registered accounts (`name`, `email`, `password` [hashed], `role`: `USER` | `ADMIN`).
- **`accesswindows`**: Stores assigned time windows (`user` ref, `startTime`, `endTime`, `assignedBy` ref, `createdAt`, `updatedAt`).
- **`accesslogs`**: Stores audit records of access checks (`user` ref, `status`: `GRANTED` | `DENIED`, `accessTime`).

## Steps to Run Locally

### 1. Backend Setup

```bash
git clone [https://github.com/nithyasree-21/Time-Based-Access-Window-System.git](https://github.com/nithyasree-21/Time-Based-Access-Window-System.git)
cd Time-Based-Access-Window-System/backend
npm install
```

Create a `.env` file inside `backend/` with your environment variables (`MONGO_URI`, `JWT_SECRET`, `ADMIN_REGISTRATION_KEY`, `PORT`), then start the server:

```bash
node server.js
```

### 2. Frontend Setup

```bash
git clone [https://github.com/nithyasree-21/Time-Based-Access-Window-System-Frontend.git](https://github.com/nithyasree-21/Time-Based-Access-Window-System-Frontend.git)
cd Time-Based-Access-Window-System-Frontend
npm install
```

Create a `.env` file in the frontend root:

```env
VITE_API_URL=[https://time-based-access-window-system-zjso.onrender.com](https://time-based-access-window-system-zjso.onrender.com)
```

Run the development server:

```bash
npm run dev
```

Or build for production:

```bash
npm run build
```

## Submission Links Summary

- **Frontend GitHub Repo:** https://github.com/nithyasree-21/Time-Based-Access-Window-System-Frontend
- **Frontend Deployed (Vercel):** https://time-based-access-window-system-fro-nine.vercel.app
- **Backend GitHub Repo:** https://github.com/nithyasree-21/Time-Based-Access-Window-System
- **Backend Deployed (Render):** https://time-based-access-window-system-zjso.onrender.com