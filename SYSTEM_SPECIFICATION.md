# Nurses Group | Comprehensive System Specification & Architecture

This document serves as the authoritative source of truth for the **Nurses Group Application Portal**. It provides a deep dive into the backend architecture, frontend ecosystem, security protocols, core functionalities, and accessibility standards.

---

## 🏗️ 1. System Architecture & Methodology

The platform is built using the **Modern Monolith** architectural pattern. This approach leverages the power of a robust server-side framework (Laravel) combined with the interactivity of a modern frontend library (React) via **Inertia.js**.

### Key Architectural Pillars:
- **No-API Overhead**: By using Inertia.js, the system avoids the complexity of maintaining a separate REST or GraphQL API. Data is passed directly from Laravel controllers to React components as props.
- **Single Page Application (SPA)**: The user experience is seamless, with "XHR-based" navigation that prevents full page reloads while maintaining browser history and SEO-friendly URLs.
- **Service-Driven Logic**: Complex operations like compliance scoring and automated notifications are decoupled into dedicated service-like logic within the controllers and models.
- **Type Safety**: TypeScript is utilized throughout the frontend to ensure data integrity and reduce runtime errors.

---

## 🖥️ 2. Backend Infrastructure (The Engine)

The backend is powered by **Laravel 12** running on **PHP 8.2+**. It manages data persistence, authentication, business logic, and background processes.

### Core Components:
- **Routing Engine**: Defined in `routes/web.php` and `routes/auth.php`. It utilizes middleware groups for authentication and role-based access control.
- **Middleware Layers**:
    - `auth`: Ensures only authenticated users can access dashboards.
    - `admin`: Restricts access to the Admin Command Center to users with the `admin` role.
    - `throttle`: Prevents brute-force attacks on sensitive endpoints (e.g., OTP verification).
- **Eloquent ORM**: Provides an abstraction layer for the MySQL database.
    - **Encrypted Fields**: Sensitive data (NMC PIN, DBS Number, Share Codes) are automatically encrypted/decrypted using AES-256 via Laravel's built-in `encrypted` cast.
    - **Dynamic Attributes**: The `compliance_score` is a virtual attribute calculated in real-time based on profile completeness and document uploads.

### Database Schema Highlights:
- `users`: Core authentication data (email, hashed password, role).
- `applications`: Detailed applicant data, including job preferences and professional credentials.
- `doc_requests`: Tracks specific document requirements (e.g., CV, DBS, Visa) and their upload status.
- `interviews`: Manages scheduling, rounds, and meeting links.
- `questions`: Stores public enquiries from the landing page.
- `admin_queries`: Facilitates private communication between HR and applicants.
- `status_history`: A ledger for auditing every status transition (e.g., Pending -> Interviewing).

---

## 🎨 3. Frontend Ecosystem (The Interface)

The frontend is a high-performance **React 18** application styled with custom-engineered **Vanilla CSS**.

### Technical Stack:
- **React.js (TypeScript)**: For building interactive, component-based UIs.
- **Inertia.js**: The bridge between the backend and frontend.
- **Vite**: The build tool and asset bundler, providing hot module replacement (HMR) and optimized production builds.
- **Lucide React**: A lightweight icon library for consistent visual language.
- **Vanilla CSS**: Used for maximum flexibility and performance. The design system is defined in `resources/css/app.css` and page-specific modules.

### Design Standards:
- **Glassmorphism**: Subtle translucent backgrounds with backdrop-filters for a premium feel.
- **Bento Grid**: Utilized in the Home page and Analytics dashboard for organized, information-dense layouts.
- **Micro-Animations**: CSS transitions and keyframe animations for hover states, modal entries, and scroll reveals.
- **Dark Mode Support**: The UI is designed with a professional dark/neutral aesthetic by default.

---

## 🔒 4. Security & Data Protection

Security is not a feature but the foundation of the platform.

### Multi-Layered Defense:
1. **Passwordless Entry (OTP)**: Optional or secondary verification using 6-digit codes delivered via secure SMTP.
2. **CSRF Protection**: Every state-changing request is protected by a unique cross-site request forgery token.
3. **Mass Assignment Protection**: Models strictly define `$fillable` attributes to prevent unauthorized database writes.
4. **Alphanumeric Captcha**: A custom visual challenge to distinguish humans from bots during registration and high-traffic submissions.
5. **Session Isolation**: Sessions are stored in the database for better persistence and easier management of concurrent logins.
6. **Rate Limiting**: Custom throttling (e.g., `throttle:10,1`) limits attempts on sensitive routes to 10 per minute.

---

## ⚙️ 5. Core Functionalities (Module Breakdown)

### A. Applicant Intake & Lifecycle
- **Dynamic Role Adaptation**: The application form adjusts its requirements based on whether the user is applying as a Nurse, HCA, or Support Worker.
- **Profile Vault**: Users can manage their personal data in a "Live Edit" mode, ensuring their records are always up-to-date.
- **Document Management**: A central hub where applicants can see exactly what documents HR needs, upload them (PDF only), and track their approval status.

### B. Admin Command Center
- **Applicant Intelligence**: A high-density table with advanced filtering (Role, Status, Compliance).
- **Compliance Visualizer**: A progress bar for each applicant that calculates a "Readiness Score" from 0% to 100%.
- **Interview Suite**: HR can schedule interviews, send automated email notifications with meeting links, and track interview outcomes.
- **Status Auditing**: A chronological history of every action taken on an application, ensuring transparency.

### C. Analytics & Business Intelligence
- **Real-Time KPIs**: Instant visibility into total applications, daily velocity, and interview volume.
- **Geographic Insights**: Heatmaps or charts showing the top cities for applicants.
- **Conversion Tracking**: Visualizing the funnel from "Applied" to "Interviewed" to "Hired."

---

## ♿ 6. Accessibility (WCAG 2.1 Compliance)

The platform is designed to be inclusive and accessible to all users.

### Key Accessibility Features:
- **Semantic HTML**: Proper use of `<header>`, `<main>`, `<section>`, and `<nav>` elements for screen reader navigation.
- **Keyboard Navigation**: All interactive elements (buttons, inputs, links) are focusable and navigable via the Tab key.
- **Contrast Ratios**: Text and UI elements meet WCAG AA standards for readability (minimum 4.5:1 ratio).
- **ARIA Labels**: Dynamic components (like modals and dropdowns) use ARIA roles and labels to provide context to assistive technologies.
- **Responsive Typography**: Font sizes use relative units (`rem`, `em`) to respect user browser preferences.

---

## 📧 7. Communication Subsystem

Automated email triggers ensure that no candidate or admin is left in the dark.

### Email Triggers:
1. **Registration/Login**: OTP delivery for secure access.
2. **Application Received**: Immediate confirmation to the applicant.
3. **Interview Scheduled**: Professional invitation with date, time, and meeting link.
4. **Document Request**: Notifies the applicant when HR requires specific paperwork.
5. **Status Update**: Alerts candidates when they are moved to "Interviewing," "Accepted," or "Rejected."
6. **Admin Enquiry**: Confirmation for visitors who use the "Ask a Question" form on the home page.

---

## 🛠️ 8. Developer Guide & Maintenance

### Setup Environment:
1. **PHP**: 8.2+
2. **Composer**: Dependency management.
3. **Node.js & NPM**: Frontend asset compilation.
4. **MySQL**: Primary database.
5. **SMTP Provider**: For email functionality.

### Key Commands:
- `php artisan serve`: Start the backend server.
- `npm run dev`: Start the Vite dev server with HMR.
- `php artisan migrate`: Update database schema.
- `npm run build`: Compile assets for production.

---

## 🚀 9. Future Roadmap & Scalability

- **AI-Powered Screening**: Implementing a basic LLM or keyword-based engine to flag high-potential candidates automatically.
- **Mobile App Wrapper**: Using Capacitor or React Native to bring the dashboard to iOS and Android.
- **Video Interview Integration**: Direct API integration with Zoom or Microsoft Teams for in-platform video calls.
- **Global Expansion**: Multi-language support (i18n) and localized compliance checks for international recruitment.

---
© 2026 Nurses Group. Documented by **Antigravity AI**.
*Status: Finalized & Verified*

---

## 📜 10. Detailed Data Dictionary (Models & Schema)

### Application Model (`app/Models/Application.php`)
- `id` (UUID/String): Unique identifier.
- `name` (String): Full name of the applicant.
- `email` (String): Contact email (linked to User).
- `role` (String): Targeted job role (Nurse, HCA, etc.).
- `nmc_pin` (Encrypted): Nursing and Midwifery Council registration number.
- `dbs_number` (Encrypted): Disclosure and Barring Service check number.
- `compliance_score` (Dynamic): Calculated attribute (0-100).

### User Model (`app/Models/User.php`)
- `name` (String): Display name.
- `email` (String): Authentication identifier.
- `password` (Hashed): Secure credential storage.
- `role` (Enum: `admin`, `user`): Access control level.

### DocRequest Model (`app/Models/DocRequest.php`)
- `applicant_email` (String): Foreign key to Application/User.
- `document_type` (String): e.g., 'CV', 'DBS', 'Visa'.
- `status` (Enum: `Pending`, `Uploaded`, `Approved`, `Rejected`).
- `file_path` (String): Location of the stored PDF.

---

## 📦 11. Frontend Component Map

### Core Pages (`resources/js/Pages/`)
- `Home.tsx`: The high-end landing page with bento grids and enquiry forms.
- `Dashboard.tsx`: The main hub for applicants to track progress and upload documents.
- `ApplicationPortal.tsx`: The multi-step intake form for new applicants.

### Admin Modules (`resources/js/Pages/Admin/`)
- `Applicants.tsx`: The primary interface for HR to manage the talent pipeline.
- `Analytics.tsx`: Business intelligence dashboard with charts and KPIs.
- `Interviews.tsx`: Calendar and scheduling interface.
- `Questions.tsx`: Public enquiry management.

---

## 🛡️ 12. Security Hardening Details

### Input Validation
Every incoming request is validated using Laravel's `FormRequest` or inline validation to ensure:
- **Email**: Valid format and uniqueness where required.
- **Documents**: Strictly `.pdf` format, max size `2048KB`.
- **Strings**: Sanitized to prevent XSS (Cross-Site Scripting).

### Authentication Flow
1. **Request**: User enters email.
2. **OTP Generation**: A random 6-digit code is generated and stored with an expiry (5 minutes).
3. **Transmission**: Sent via encrypted SMTP (TLS 1.2+).
4. **Verification**: User enters code; system validates against the database and throttles failures.
5. **Session**: Upon success, a secure, HTTP-only cookie-based session is established.

---

## 🚀 13. Deployment & Scalability

### Production Readiness
- **Cache Layers**: Utilizes Laravel's `route:cache`, `config:cache`, and `view:cache` for optimal performance.
- **Asset Optimization**: Vite tree-shaking and minification reduce frontend payload by up to 70%.
- **Database Indexing**: Composite indexes on `(email, status)` and `(created_at)` for fast dashboard rendering.

### Horizontal Scaling
The system is designed to be horizontally scalable:
- **State**: Uses `database` or `redis` for session and cache storage, allowing multiple app servers.
- **Files**: Document storage can be easily swapped from `local` to `S3` (Amazon Simple Storage Service) via Laravel's filesystem abstraction.

---
**END OF SPECIFICATION**
