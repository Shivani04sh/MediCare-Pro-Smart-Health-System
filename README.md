# 🏥 MediCare Pro — Smart Health System

A full-stack **MERN** application with AI-powered symptom checking, online appointment booking, and complete hospital management with three role-based portals.

---

## 🚀 Features

### 👤 Patient Portal
- **AI Symptom Checker** with disease predictions + suggested doctors
- **Online Appointment Booking** with real-time slot availability
- Lab Reports with color-coded normal/high/low values
- Pharmacy & Medicine ordering
- Health Records & Vaccination history
- Billing & Insurance management
- Emergency services quick access
- Profile management with vitals

### 👨‍⚕️ Doctor Portal
- Dashboard with today's appointments & stats
- Appointment management (confirm / complete)
- Patient records access
- Profile & availability management

### 🛡️ Admin Portal
- Hospital-wide statistics dashboard
- User management (activate/deactivate)
- All appointments overview
- Doctor verification

---

## 🛠️ Tech Stack

| Layer    | Technology |
|----------|-----------|
| Frontend | React 18 + Vite + React Router v6 |
| Styling  | Custom CSS (no framework needed) |
| Backend  | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth     | JWT (JSON Web Tokens) |
| Toasts   | react-hot-toast |

---

## ⚙️ Setup Instructions

### 1. Prerequisites
- Node.js v18+ installed
- MongoDB installed locally OR a MongoDB Atlas account

### 2. Clone / Extract the project
```bash
cd medicare-pro
```

### 3. Setup Backend
```bash
cd backend
cp .env.example .env
# Edit .env — set MONGO_URI to your MongoDB connection string
npm install
```

### 4. Seed the Database (optional but recommended)
```bash
npm run seed
```
This creates sample doctors, a patient, admin user, appointments, lab reports and billing records.

**Demo Login Credentials:**
| Role    | Email                     | Password    |
|---------|---------------------------|-------------|
| Admin   | admin@medicare.com        | Admin@123   |
| Doctor  | sharma@medicare.com       | Doctor@123  |
| Patient | patient@medicare.com      | Patient@123 |

### 5. Start Backend Server
```bash
npm run dev   # Development (with nodemon)
# or
npm start     # Production
```
Backend runs on: **http://localhost:5000**

### 6. Setup Frontend
```bash
cd ../frontend
npm install
npm run dev
```
Frontend runs on: **http://localhost:5173**

---

## 📁 Project Structure

```
medicare-pro/
├── backend/
│   ├── config/         # Database connection
│   ├── controllers/    # Route handlers
│   ├── middleware/      # Auth middleware
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routes
│   ├── seed/           # Database seeder
│   ├── utils/          # Symptom analyzer
│   └── server.js       # Entry point
│
└── frontend/
    └── src/
        ├── components/
        │   ├── auth/         # Login page
        │   ├── patient/      # Patient portal
        │   ├── doctor/       # Doctor portal
        │   ├── admin/        # Admin portal
        │   └── common/       # Shared layout
        ├── context/          # Auth context
        └── utils/            # Symptom data
```

---

## 🔌 API Endpoints

### Auth
- `POST /api/auth/register` — Register user
- `POST /api/auth/login`    — Login
- `GET  /api/auth/me`       — Get current user

### Doctors
- `GET  /api/doctors`           — List all doctors
- `GET  /api/doctors/:id`       — Get doctor by ID
- `PUT  /api/doctors/profile`   — Update doctor profile

### Appointments
- `POST /api/appointments`             — Book appointment
- `GET  /api/appointments`             — Get my appointments
- `PUT  /api/appointments/:id/status`  — Update status
- `GET  /api/appointments/slots/:id`   — Get available slots

### Symptoms
- `POST /api/symptoms/analyze`  — AI analyze symptoms
- `GET  /api/symptoms/history`  — Get symptom check history

### Patient
- `GET  /api/patients/profile`       — Get profile
- `PUT  /api/patients/profile`       — Update profile
- `GET  /api/patients/lab-reports`   — Get lab reports
- `GET  /api/patients/billing`       — Get billing
- `PUT  /api/patients/billing/:id/pay` — Pay bill

### Admin
- `GET  /api/admin/stats`            — Dashboard stats
- `GET  /api/admin/users`            — All users
- `PUT  /api/admin/users/:id/status` — Toggle status

---

## 💡 Additional Features to Add
- [ ] Real-time chat with doctors (Socket.io)
- [ ] Email/SMS appointment reminders
- [ ] Video consultation (WebRTC / Jitsi)
- [ ] PDF prescription download
- [ ] Push notifications
- [ ] Mobile responsive improvements

---

**Built with ❤️ for MediCare Pro**

