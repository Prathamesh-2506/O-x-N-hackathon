# Dayflow — Human Resource Management System

Dayflow is a production-quality, secure Human Resource Management System (HRMS) built using a React (Vite) frontend and a Node.js (Express) backend, utilizing local PostgreSQL as the single source of truth. It manages the daily HR workflow between employees and HR/Admin.

---

## 1. Features Implemented

### Backend (Node.js + Express + pg)
- **Layered Architecture**: Organized cleanly as `Routes -> Middleware -> Controllers -> Services -> Repositories -> PostgreSQL`.
- **Database Migrations & Seeding**:
  - `migrations.js` runs SQL schema files sequentially and prevents double-running by tracking schema states in the database.
  - `seed.js` clears data and populates clean, production-like tables (departments, leave types, users/employees, salaries, attendance records, leave requests).
- **Custom Security & Cryptography**:
  - **No external authentication packages** (Clerk, Firebase, etc.). Passwords hashed using native `crypto.scrypt()` with random unique salts.
  - **Server-Side Session Management**: Generates secure random 32-byte session tokens, hashes them using SHA-256 for storage in the `sessions` table, and sets them on clients via `HttpOnly`, `Secure` (in production), and `SameSite=Lax` cookies.
  - **Role-Based Access Control (RBAC)**: Middleware validates access permissions (`ADMIN`, `HR`, `EMPLOYEE`) on protected routes.
  - **Rate Limiting**: Integrated `express-rate-limit` on authentication routes to mitigate brute-force attacks.
  - **SQL Injection Protection**: Every SQL query is parameterized (using `$1, $2, ...` query placeholders).
  - **Centralized Error Handling**: Express middleware captures all exceptions, logs details for development, and returns uniform, sanitized JSON responses to clients to prevent system information leakage.
- **Attendance Module**: Handles check-in and check-out logs using server timestamps. Calculates total hours, blocks duplicate logs, and marks status as `HALF_DAY` if duration is under 4 hours.
- **Leave Management**: Checks for overlapping leave ranges, prevents employees from reviewing their own leaves, logs audit logs, and pushes notifications.
- **Payroll (Sensitive)**: Exposes read-only views to employees (`/api/payroll/me`) while allowing editing/reviewing strictly to ADMIN/HR users.

### Frontend (React + Vite + Tailwind CSS + Framer Motion)
- **Custom Design System**: Structured in `index.css` using modern typography (Inter for UI, Playfair Display for branding), responsive margins, sleek shadows, and custom scrollbars.
- **Vite Proxy Dev Server**: Formatted to proxy `/api` calls directly to the port `5000` backend server, avoiding CORS complications.
- **Client API Integration**: Reusable `api.js` client wrapper to send requests with credentials (cookies) and throw structured errors.
- **State Management & Authentication Hook**: `AuthProvider` and `useAuth()` hook verify session cookies on load and manage active profiles.
- **Framer Motion Transitions**: Smooth animations (150ms to 300ms) on modals, overlays, and page changes.
- **Employee Views**:
  - **Dashboard**: Features a real-time ticking clock, check-in/out widgets, recent notifications feed, leaves metric card, and recent logs.
  - **Attendance Log**: Paginated table listing check-in/out times.
  - **Leave Applications**: Form to select type, range, and reasons (validates overlap warnings) and history log.
  - **My Payroll**: Secure page displaying gross, basic, allowances, deductions, and take-home net salary.
- **Admin & HR Views**:
  - **Dashboard**: Live metric cards (Staff present, absent, on leave, pending requests) and audit activity logs.
  - **Employee Directory**: Paginated grid to filter staff by department, search code, and edit profile.
  - **Attendance Monitor**: Calendar filters to audit log hours.
  - **Leave Requests Manager**: Reviews applications with dialogs to type decision comments.
  - **Payroll Manager**: Modifies basic, allowances, and deductions columns (calculates totals on backend).
  - **System Audit Trails**: Live logs table auditing logins, updates, and reviews.

---

## 2. Database Integration & Schema

### PostgreSQL ERD Relationships:
```text
                    ┌──────────────┐
                    │    USERS     │
                    └──────┬───────┘
                           │
             ┌─────────────┼─────────────┐
             │             │             │
             ▼             ▼             ▼
        EMPLOYEES       SESSIONS      NOTIFICATIONS
             │
     ┌───────┼────────┬──────────────┐
     │       │        │              │
     ▼       ▼        ▼              ▼
DEPARTMENT ATTENDANCE LEAVE       SALARY
                      │
                      ▼
                LEAVE_TYPES

USERS ──► AUDIT_LOGS
```

### Table Definitions:
1. `users`: Stores user emails, passwords (hashed), role (`ADMIN`, `HR`, `EMPLOYEE`), status, and timestamp flags.
2. `departments`: Company departments (Engineering, HR, Finance, etc.).
3. `employees`: Professional info linked to `users(id)` and `departments(id)`.
4. `attendance`: Check-in/out timestamps. Unique constraint on `(employee_id, attendance_date)` prevents duplicate check-ins.
5. `leave_types`: Configured default days.
6. `leave_requests`: Applied leave ranges. Linked to reviewer `users(id)`.
7. `salary_structures`: Compensation metrics. Linked to `employees(id)`.
8. `notifications`: In-app logs.
9. `sessions`: Validated active logins mapping hashed cookie session values.
10. `audit_logs`: Operations tracking log data.

---

## 3. How to Use the Application

### 1. Pre-requisites & Database Setup
Ensure you have **PostgreSQL** installed locally.
1. Run `psql` (or pgAdmin) and create a database named `dayflow`:
   ```sql
   CREATE DATABASE dayflow;
   ```
2. Open `backend/.env` and update the `DATABASE_URL` with your local PostgreSQL credentials:
   ```text
   DATABASE_URL=postgresql://<username>:<password>@localhost:5432/dayflow
   ```

### 2. Startup Instructions
Open two terminal windows in the project directory.

#### Terminal 1: Backend Setup & Server
```bash
cd backend
npm install
npm run migrate   # Run database migrations to construct the tables
npm run seed      # Seed the database with mock employees, admins, and logs
npm run start     # Starts the API server on http://localhost:5000
```

#### Terminal 2: Frontend Client
```bash
cd frontend
npm install
npm run dev       # Starts the React client on http://localhost:5173
```

### 3. Testing Workflows
Access the app at `http://localhost:5173` and log in with these seeded accounts:

| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@dayflow.com` | `Password@123` |
| **HR** | `hr@dayflow.com` | `Password@123` |
| **Employee** | `alice@dayflow.com` | `Password@123` |

#### Testing Check-In/Out (Employee):
1. Log in as `alice@dayflow.com`.
2. On the dashboard, click **Check In**. Your check-in time will be logged.
3. Click **Check Out** later in the day. The app will calculate your hours and log them. If you check out in under 4 hours, it will flag your status as `HALF_DAY`.

#### Testing Leave Applications (Employee -> Admin):
1. Log in as `alice@dayflow.com`. Go to the **Leaves** tab.
2. Fill out the form (e.g., select PAID, select future dates) and submit.
3. Sign out, and log in as `hr@dayflow.com`.
4. Go to **Leave Requests** in the navigation bar. You will see Alice's pending request.
5. Click **Review**, enter an admin comment (e.g. "Approved, enjoy your vacation"), and click **Approve**.
6. Switch back to Alice's profile. You will see the approved leave in the history table and receive a notification header badge.

#### Testing Payroll Security:
1. Log in as `alice@dayflow.com`. You can click **My Payroll** to view your own salary.
2. Try opening Chrome DevTools or making an unauthorized request to `/api/payroll`. The backend server will reject the query and return a `403 Forbidden` error.
3. Log in as `admin@dayflow.com`. Go to **Payroll Manager** and click **Update** to modify Alice's salary.
