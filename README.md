# Nurses Group | Recruitment Command Center

A high-end, premium recruitment and application management portal built for **Nurses Group**. This platform streamlines the journey for healthcare professionals while providing administrators with a powerful, data-driven command center.

## 🚀 Key Features

### 🏛️ Admin Command Center
- **Applicant Tracking**: Manage thousands of candidates with real-time status updates and intelligent filtering (now including the *Kitchen Assistant* role).
- **Automated Workflows**: Moving candidates through the pipeline automatically updates their status (e.g., passing an interview automatically moves them to the *Verification (Step 2)* stage).
- **Document Vault**: Request and review compliance documents (DBS, NMC Pin, etc.).
- **Interview Calendar**: Schedule, pass, fail, or cancel candidate interviews. Built-in automation reverts applications to *Pending* if an interview is cancelled.
- **Audit Trail**: Full history of status changes and administrative notes.

### 📊 Professional Analytics
- **Live KPIs**: Real-time tracking of total applications, conversion rates, and recruitment trends using a live 7-day rolling average.
- **Recruitment Funnel**: Visual breakdowns of candidate distribution across all stages (Pending, Scheduled, Verification, Accepted, Rejected).
- **Data-Driven Insights**: Optimized queries for fast data visualization directly from the database.

### 🛡️ Secure Candidate Portal
- **Automated Communication**: Candidates receive instant dashboard notifications and automated emails regarding interview outcomes and document requests.
- **OTP Authentication**: 6-digit email verification for secure, password-less entry.
- **Dynamic Application Flow**: Role-specific forms for Nurses, HCAs, Support Workers, and Kitchen Assistants.
- **Instant Status Tracking**: Candidates can monitor their progress in real-time.

---

## 🛠️ Technology Stack

- **Backend**: Laravel 12 (PHP 8.2+)
- **Frontend**: React (TypeScript) with Inertia.js
- **Styling**: Premium Vanilla CSS with Lucide Icons
- **Database**: MySQL (Optimized with specific indexing)
- **Tooling**: Vite, XAMPP (Local Environment)

---

## ⚡ Performance Optimizations

Recently updated for maximum efficiency:
- **Optimized Data Fetching**: Implemented row limiting and column filtering for large datasets.
- **Database Indexing**: Added indexes to `email` and `status` columns for near-instant lookups.
- **Intelligent Navigation**: Fully dynamic, authentication-aware UI for a seamless user experience.

---

## 💻 Local Setup

1. **Environment**: Ensure you have XAMPP installed with PHP 8.2+.
2. **Clone & Install**:
   ```bash
   npm install
   composer install
   ```
3. **Database**: Create a database named `care_portal` in phpMyAdmin.
4. **Configuration**:
   - Copy `.env.example` to `.env`.
   - Update `DB_HOST`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD`.
   - Set `APP_URL` to your local path (e.g., `http://localhost/ApplicaitonPortal_php/public`).
5. **Initialize**:
   ```bash
   php artisan migrate
   php artisan key:generate
   ```
6. **Run**:
   ```bash
   npm run dev
   ```

---

## 🔒 Security
The portal implements strict security protocols:
- **Guest-Redirection**: Intelligent handling of authenticated states.
- **Encrypted Storage**: Sensitive candidate data (NMC Pins, etc.) is encrypted at rest.
- **Throttling**: Rate-limiting on authentication and application endpoints.

---
© 2026 Nurses Group. Powered by John & Smith.
