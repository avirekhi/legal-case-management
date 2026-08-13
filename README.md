# LexTrack — Legal Case Management System

A full-stack MERN application for law firms to manage cases, clients, lawyers, and court hearings from a single, clean dashboard.

## Tech Stack

- **Frontend:** React.js (Create React App), React Router, Axios, plain CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Auth:** JWT (JSON Web Tokens) + bcrypt password hashing

## Features

- 🔐 **Authentication** — JWT-based login, protected routes, role field on users (admin/lawyer/staff)
- 📊 **Dashboard** — total/active/closed case counts, total clients & lawyers, upcoming hearings, recent cases
- 📁 **Case Management** — add, edit, delete, search, and filter cases by status/type
- 👥 **Client Management** — full CRUD, with a safeguard against deleting clients linked to existing cases
- ⚖️ **Lawyer Management** — full CRUD, with a safeguard against deleting lawyers linked to existing cases
- 📅 **Hearing Management** — schedule hearings, view upcoming hearings, filter by status
- 📄 **Document Details** — store document name + description per case (no file upload, as requested)
- 🔎 **Search & Filter** — across cases, clients, and lawyers
- 📱 **Responsive Design** — collapsible sidebar on mobile/tablet

## Folder Structure

```
legal-case-management/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── caseController.js
│   │   ├── clientController.js
│   │   ├── lawyerController.js
│   │   ├── hearingController.js
│   │   └── dashboardController.js
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT protect + role authorize
│   │   └── errorMiddleware.js     # Central error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Client.js
│   │   ├── Lawyer.js
│   │   ├── Case.js                # includes embedded Document subdocuments
│   │   └── Hearing.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── caseRoutes.js
│   │   ├── clientRoutes.js
│   │   ├── lawyerRoutes.js
│   │   ├── hearingRoutes.js
│   │   └── dashboardRoutes.js
│   ├── seed/
│   │   └── seedData.js            # Sample data loader
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   └── manifest.json
│   ├── src/
│   │   ├── api/
│   │   │   ├── axios.js           # Axios instance + interceptors
│   │   │   └── services.js        # All API call functions
│   │   ├── components/
│   │   │   ├── Layout.js
│   │   │   ├── Sidebar.js
│   │   │   ├── Modal.js
│   │   │   ├── ConfirmDialog.js
│   │   │   ├── StatusBadge.js
│   │   │   └── ProtectedRoute.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Cases.js
│   │   │   ├── CaseDetail.js
│   │   │   ├── Clients.js
│   │   │   ├── Lawyers.js
│   │   │   ├── Hearings.js
│   │   │   └── NotFound.js
│   │   ├── styles/
│   │   │   └── index.css          # Global theme
│   │   ├── App.js
│   │   └── index.js
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## Database Collections

| Collection | Key Fields |
|---|---|
| **Users** | name, email, password (hashed), role |
| **Clients** | name, email, phone, address, occupation, notes |
| **Lawyers** | name, email, phone, specialization, barCouncilId, experienceYears, status |
| **Cases** | caseNumber, title, caseType, description, client (ref), lawyer (ref), status, courtName, filingDate, documents[] |
| **Hearings** | case (ref), hearingDate, hearingTime, courtRoom, judge, purpose, remarks, status |

## Setup Instructions

### Prerequisites
- Node.js v16+
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` with your MongoDB URI and a secure JWT secret:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/legal_case_management
JWT_SECRET=change_this_to_a_long_random_secret_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

Seed the database with sample data (creates demo users, clients, lawyers, cases, and hearings):

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev    # with nodemon (auto-restart)
# or
npm start      # plain node
```

The API will run at `http://localhost:5000`.

### 2. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

The default `.env` already points to `http://localhost:5000/api`, so no changes are needed for local development.

Start the React app:

```bash
npm start
```

The app will open at `http://localhost:3000`.

### 3. Demo Login Credentials

After running `npm run seed` in the backend:

| Role | Email | Password |
|---|---|---|
| Admin | admin@lawfirm.com | admin123 |
| Staff | staff@lawfirm.com | staff123 |

## API Endpoints Overview

All endpoints (except `/api/auth/login` and `/api/auth/register`) require an `Authorization: Bearer <token>` header.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Get current logged-in user |
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET/POST | `/api/clients` | List / create clients (supports `?search=`) |
| GET/PUT/DELETE | `/api/clients/:id` | Get / update / delete a client |
| GET/POST | `/api/lawyers` | List / create lawyers (supports `?search=`) |
| GET/PUT/DELETE | `/api/lawyers/:id` | Get / update / delete a lawyer |
| GET/POST | `/api/cases` | List / create cases (supports `?search=&status=&caseType=`) |
| GET/PUT/DELETE | `/api/cases/:id` | Get (with hearings) / update / delete a case |
| POST | `/api/cases/:id/documents` | Add a document to a case |
| DELETE | `/api/cases/:id/documents/:docId` | Remove a document from a case |
| GET/POST | `/api/hearings` | List / create hearings (supports `?upcoming=true&caseId=&status=`) |
| GET/PUT/DELETE | `/api/hearings/:id` | Get / update / delete a hearing |

## Notes

- Deleting a **Client** or **Lawyer** that still has cases linked to them is blocked by the API to protect data integrity.
- Deleting a **Case** also removes its associated hearings.
- Documents are stored as plain text metadata (name + description) — no file upload/storage is implemented, per requirements.
- Passwords are hashed with bcrypt before being stored; plaintext passwords are never persisted or returned by the API.
- The JWT secret in `.env.example` is a placeholder — always replace it with a strong, random secret before deploying.

## Production Build (Frontend)

```bash
cd frontend
npm run build
```

Serve the resulting `build/` folder with any static host, or configure Express to serve it directly from the backend for a single-deployment setup.
