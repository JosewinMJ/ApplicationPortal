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
- **Frontend**: Blade Templates with HTML5
- **Styling**: Premium Vanilla CSS with Lucide Icons
- **Database**: SQLite (Pre-configured, no database server setup required)
- **Tooling**: Built-in PHP CLI Server

---

## 💻 Local Setup

1. **Environment**: Ensure you have PHP 8.2+ installed.
2. **Install Dependencies**:
   ```bash
   composer install
   ```
3. **Database**: 
   The application is configured to use a local **SQLite** database (`database/database.sqlite`) which is already pre-configured. No external MySQL setup or phpMyAdmin is required.
4. **Configuration**:
   - Copy `.env.example` to `.env` if not already present.
   - Run `php artisan key:generate` to generate your application key.
5. **Run the Application**:
   - **Option A (Windows)**: Double-click the [start-admin-dashboard.bat](file:///c:/xampp/htdocs/ApplicaitonPortal_backup/start-admin-dashboard.bat) script.
   - **Option B (Terminal)**: Run `php artisan serve` in your terminal.
6. **Access**:
   - Open your browser and go to `http://localhost:8000`.

---

## 🔒 Security
The portal implements strict security protocols:
- **Guest-Redirection**: Intelligent handling of authenticated states.
- **Encrypted Storage**: Sensitive candidate data (NMC Pins, etc.) is encrypted at rest.
- **Throttling**: Rate-limiting on authentication and application endpoints.

---
© 2026 Nurses Group. Powered by John & Smith.
