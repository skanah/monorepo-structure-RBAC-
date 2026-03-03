# NVU Platform (Pwadriel)

A comprehensive educational platform for Nigerian tertiary institutions, featuring institution directory, centralized admissions, and virtual learning management system (LMS).

---

## 🏗 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                            NVU Platform                                  │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐         ┌──────────────────┐                     │
│  │     Frontend     │◄───────►│      Backend     │                     │
│  │    (Next.js)     │  REST   │   (Express.js)   │                     │
│  │   Port: 3000     │   API   │   Port: 3001     │                     │
│  └──────────────────┘         └────────┬─────────┘                     │
│                                        │                                │
│                                        ▼                                │
│                              ┌──────────────────┐                       │
│                              │   PostgreSQL DB  │                       │
│                              │   (Relational)   │                       │
│                              └──────────────────┘                       │
└─────────────────────────────────────────────────────────────────────────┘
```

### Monorepo Structure

```
nvu/
├── apps/
│   ├── frontend/           # Next.js 14 + React 18 + Tailwind CSS
│   │   ├── pages/          # File-based routing
│   │   ├── contexts/       # React Context (Auth, State)
│   │   ├── components/     # Reusable UI components
│   │   ├── styles/         # Global styles & Tailwind config
│   │   └── config/         # App configuration
│   │
│   └── backend/            # Express.js + PostgreSQL
│       ├── src/
│       │   ├── routes/     # API route handlers
│       │   ├── models/     # Data models
│       │   ├── middleware/ # Auth, sanitization, uploads
│       │   └── docs/       # Swagger/OpenAPI docs
│       ├── db/
│       │   ├── schema.sql  # Database schema
│       │   ├── init.js     # Database initialization
│       │   └── connection.js # PG connection pool
│       └── uploads/        # File storage (local/S3)
│
└── packages/
    └── shared/             # Shared TypeScript types & utilities
```

---

## 🛠 Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 14.x | React framework with SSR/SSG |
| **React** | 18.x | UI component library |
| **Tailwind CSS** | 3.3.x | Utility-first CSS framework |
| **TypeScript** | 5.x | Type safety (shared package) |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 18+ | JavaScript runtime |
| **Express.js** | 4.18.x | Web framework |
| **PostgreSQL** | 14+ | Primary database |
| **JWT** | 9.x | Authentication tokens |
| **bcryptjs** | 2.4.x | Password hashing |
| **Helmet** | 8.x | Security headers |
| **express-rate-limit** | 8.x | API rate limiting |
| **Multer** | 1.4.x | File upload handling |
| **Swagger** | 5.x | API documentation |

### Payment Integration
| Gateway | Purpose |
|---------|---------|
| **Flutterwave** | Card & bank transfer payments |
| **Paystack** | Alternative payment processor |

---

## 📐 System Design

### Authentication Flow
```
┌─────────┐      ┌──────────┐      ┌──────────┐      ┌──────────┐
│  Client │      │ Frontend │      │ Backend  │      │ Database │
└────┬────┘      └────┬─────┘      └────┬─────┘      └────┬─────┘
     │                │                 │                  │
     │  Login Creds   │                 │                  │
     │───────────────►│                 │                  │
     │                │  JWT Sign-In    │                  │
     │                │────────────────►│                  │
     │                │                 │  Query User      │
     │                │                 │─────────────────►│
     │                │                 │◄─────────────────│
     │                │                 │  Verify Password │
     │                │  JWT Token      │                  │
     │                │◄────────────────│                  │
     │  Set Cookie    │                 │                  │
     │◄───────────────│                 │                  │
```

### Database Schema

**Core Tables:**
- `users` - Authentication & user profiles (students, instructors, admins)
- `institutions` - Nigerian tertiary institutions directory
- `courses` - LMS course catalog
- `enrollments` - Student-course enrollments with progress tracking
- `applications` - Institution admission applications
- `payments` - Transaction records with commission splitting

**Key Features:**
- JSONB fields for flexible data (contact info, pricing, social media)
- Automatic `updated_at` triggers
- Optimized indexes for common queries
- Foreign key constraints with cascading deletes

---

## 🔐 Security Architecture

### Middleware Stack
```
Request → Helmet (Headers) → Rate Limit → CORS → JSON Parse → Sanitize → Route Handler
```

| Middleware | Purpose |
|------------|---------|
| `helmet()` | Sets secure HTTP headers (XSS, clickjacking protection) |
| `rate-limit` | 100 requests per 15 minutes per IP |
| `cors` | Configured for frontend origin only |
| `sanitizeRequest` | Input sanitization against XSS/SQL injection |
| `authenticateToken` | JWT verification for protected routes |
| `authorizeRoles` | Role-based access control (RBAC) |

### User Roles
- `student` - Browse institutions, apply, enroll in courses
- `instructor` - Create/manage courses, view enrollments
- `admin` - Platform management, user moderation
- `institution` - Manage institution profile, review applications

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ ([Download](https://nodejs.org))
- **Yarn** (v3+) - `npm install -g yarn`
- **PostgreSQL** 14+ ([Download](https://postgresql.org))

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/nvu.git
cd nvu
yarn install
```

### 2. Database Setup

```bash
# Create database
psql -U postgres
CREATE DATABASE nvu_platform;
\q

# Initialize schema
cd apps/backend
psql -U postgres -d nvu_platform -f db/schema.sql
```

### 3. Environment Configuration

**Backend** (`apps/backend/.env`):
```bash
# Copy template
cp apps/backend/.env.example apps/backend/.env
```

| Variable | Description |
|----------|-------------|
| `PORT` | Backend server port (default: 3001) |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `FLUTTERWAVE_PUBLIC_KEY` | Flutterwave public key |
| `FLUTTERWAVE_SECRET_KEY` | Flutterwave secret key |
| `PAYSTACK_PUBLIC_KEY` | Paystack public key |
| `PAYSTACK_SECRET_KEY` | Paystack secret key |
| `CORS_ORIGIN` | Frontend URL for CORS |

**Frontend** (`apps/frontend/.env`):
```bash
cp apps/frontend/.env.example apps/frontend/.env
```

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |
| `NEXT_PUBLIC_APP_NAME` | Application display name |

### 4. Start Development

```bash
# Start all services (root directory)
yarn dev

# Or start individually
cd apps/backend && yarn dev    # Backend: http://localhost:3001
cd apps/frontend && yarn dev   # Frontend: http://localhost:3000
```

### 5. API Documentation

Access Swagger UI at: **http://localhost:3001/api-docs**

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/auth/register` | User registration | No |
| `POST` | `/auth/login` | User login | No |
| `GET` | `/institutions` | List all institutions | No |
| `GET` | `/institutions/:id` | Get institution details | No |
| `POST` | `/applications` | Submit admission application | Yes (Student) |
| `GET` | `/courses` | List courses | No |
| `POST` | `/courses` | Create course | Yes (Instructor) |
| `POST` | `/enrollments` | Enroll in course | Yes (Student) |
| `POST` | `/payments` | Process payment | Yes |
| `GET` | `/admin/users` | List all users | Yes (Admin) |

---

## 🧪 Testing

```bash
# Run all tests
yarn test

# Backend tests only
cd apps/backend && yarn test

# Frontend tests only
cd apps/frontend && yarn test
```

---

## 📦 Build & Deployment

### Build for Production

```bash
# Build all packages
yarn build

# Build individually
cd apps/frontend && yarn build  # Next.js build
cd apps/backend && yarn build   # TypeScript compile (if applicable)
```

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use production `DATABASE_URL`
- [ ] Generate secure `JWT_SECRET` (min 32 chars)
- [ ] Configure live payment gateway keys
- [ ] Enable HTTPS/TLS
- [ ] Set up database backups
- [ ] Configure logging/monitoring
- [ ] Set up CDN for static assets

### Recommended Hosting

| Component | Options |
|-----------|---------|
| **Frontend** | Vercel, Netlify, AWS Amplify |
| **Backend** | Railway, Render, Heroku, AWS ECS |
| **Database** | Supabase, Railway Postgres, AWS RDS |
| **File Storage** | AWS S3, Cloudinary, DigitalOcean Spaces |

---

## 📂 Key Files Reference

| File | Purpose |
|------|---------|
| `apps/backend/db/schema.sql` | Complete database schema |
| `apps/backend/src/middleware/auth.js` | JWT authentication logic |
| `apps/backend/src/routes/` | All API route handlers |
| `apps/frontend/contexts/AuthContext.js` | Frontend auth state management |
| `packages/shared/` | Shared TypeScript types |

---

## 🤝 Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit changes (`git commit -m 'Add amazing feature'`)
3. Push to branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

---

## 📄 License

Private - All rights reserved

---

## 📞 Support

For issues and questions, please open an issue on GitHub or contact the development team.
