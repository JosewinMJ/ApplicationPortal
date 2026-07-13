# Nurses Group | Project Architecture & Documentation

This document provides a comprehensive breakdown of the **Nurses Group Application Portal**, covering the technical stack, core functionality, security protocols, and performance architecture.

---

## 🛠️ Technical Stack

### Backend Core
- **Framework**: Laravel 12 (PHP 8.2+)
- **Architecture**: MVC (Model-View-Controller) with a focus on Service-driven logic.
- **State Management**: Server-side session management with `database` driver for persistence.
- **Mail System**: SMTP (Gmail) integrated for OTP delivery and administrative alerts.

### Frontend Architecture
- **Engine**: React.js with TypeScript for type-safe UI development.
- **Communication**: **Inertia.js** (The "Modern Monolith" approach), allowing for a Single Page Application (SPA) experience without the complexity of a separate API.
- **Styling**: Custom-engineered Vanilla CSS. No heavy utility frameworks are used, ensuring maximum performance and a unique brand identity.
- **Icons**: Lucide React for consistent, scalable vector iconography.

### Data Layer
- **Database**: MySQL (hosted via XAMPP).
- **ORM**: Eloquent (Laravel's Object-Relational Mapper).
- **Encryption**: AES-256 encryption via Laravel's `Encrypter` for sensitive candidate fields.

---

## 🏛️ System Functions

### 1. Admin Command Center (HR Portal)
The administrative hub is designed as a high-density data terminal for recruitment managers.
- **KPI Dashboard**: Real-time stats on applicant flow, interview volume, and support desk status.
- **Candidate Management**:
    - **Audit Trails**: Complete history of status changes and administrative interactions.
    - **Compliance Engine**: Automated calculation of candidate "Compliance Scores" based on provided documentation.
    - **Internal Notes**: A private collaborative space for HR team members to leave notes on specific applicants.
- **Interview Workflow**: End-to-end management from scheduling to notifying candidates with meeting links.
- **Analytics Hub**: A data-driven module to visualize recruitment trends and conversion rates.
- **Support Desk**: A centralized queue to manage and reply to candidate inquiries.

### 2. Candidate Portal (Applicant Journey)
A streamlined, user-friendly experience focused on conversion and ease of use.
- **OTP Authentication**: Secure, passwordless entry using 6-digit email verification.
- **Dynamic Application System**: Logic-based forms that adapt fields based on the selected role (Nurse vs. HCA).
- **Personal Dashboard**: 
    - **Progress Tracking**: Real-time visualization of application status (Pending, Interview, etc.).
    - **Document Vault**: A secure upload interface for compliance certificates and IDs.
- **Application Withdrawal**: Users can cancel their own active applications directly from their dashboard.
- **In-App Notifications**: Real-time alerts regarding document requests or interview updates.

---

## 🔒 Security Protocols

### Data Integrity
- **Encrypted Storage**: Sensitive data such as NMC Pins, DBS Numbers, and Right-to-Work codes are encrypted in the database.
- **Mass Assignment Protection**: Strict `$fillable` attribute usage in Eloquent models.

### Authentication & Authorization
- **Role-Based Access Control (RBAC)**: Strict separation between `admin` and `user` roles via Middleware.
- **Throttling**: Rate-limiting implemented on authentication attempts and form submissions to prevent brute-force attacks.
- **CSRF Protection**: Comprehensive protection against cross-site request forgery via Inertia/Laravel.

---

## ⚡ Performance Engineering

- **Database Optimization**: Custom indexing on `email`, `status`, and `user_id` columns to ensure O(1) or O(log n) lookup speeds.
- **Intelligent Data Fetching**: 
    - **Payload Limiting**: The dashboard only retrieves the latest relevant records to minimize memory usage.
    - **Column Filtering**: Selective SQL queries in the Analytics hub to prevent unnecessary decryption of unused data.
- **Vite Bundling**: Frontend assets are compiled and minified using Vite for lightning-fast delivery.
- **Dynamic UI**: Navigation and CTAs are rendered based on the user's authentication state to reduce redundant redirects.

---

## 📁 Directory Structure (Key Areas)

- `app/Http/Controllers`: Backend logic and route handling.
- `app/Models`: Database structure and relationship definitions.
- `resources/js/Pages`: React components and UI views.
- `resources/css/pages`: Custom CSS modules for specific platform areas.
- `routes/web.php` & `routes/auth.php`: Application routing and middleware assignments.

---
© 2026 Nurses Group. Documentation maintained by Antigravity.
