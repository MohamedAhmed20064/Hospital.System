# Smart HMS Backend

Express + TypeScript backend for the Smart Hospital Management System.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env with your database credentials
npx prisma migrate dev
npx prisma db seed
npm run dev
```

## API Endpoints

| Method | Endpoint | Auth | Roles |
|--------|----------|------|-------|
| POST | /api/auth/register | No | - |
| POST | /api/auth/login | No | - |
| GET | /api/auth/me | Yes | All |
| GET/POST/PUT | /api/patients | Yes | Admin, Receptionist (write) |
| GET/POST/PUT | /api/doctors | Yes | Admin (write) |
| PUT | /api/doctors/:id/shifts | Yes | Admin |
| GET/POST/PUT/PATCH | /api/appointments | Yes | Admin, Receptionist (write) |
| GET/POST | /api/reports | Yes | Admin, Doctor (write) |
| GET | /api/analytics/dashboard | Yes | All |
| GET | /api/analytics/trends | Yes | All |
| GET | /api/analytics/peaks | Yes | All |
