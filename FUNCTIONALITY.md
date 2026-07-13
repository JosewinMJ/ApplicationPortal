# Nurses Group Application Portal - Full Functionality Guide (A to Z)

This document is a comprehensive technical and functional breakdown of the entire platform, detailing every user-facing and administrative capability.

---

## 🗺️ Phase 1: Guest & Public Interactions
The "Home Page" serves as the digital front door, designed for high-end conversion and visitor support.

### 1. Landing Experience
- **Fluid Visual Design**: Modern Bento-grid layout with high-quality nursing imagery and responsive sections.
- **Micro-Interaction Animations**: Every section features a "Reveal-on-Scroll" effect to ensure a premium browsing experience.
- **Dynamic Navigation**: A smart sticky-navbar that follows the user, featuring a high-contrast "Apply Now" call-to-action.

### 2. Information & Engagement
- **Mission & Vision Cards**: Interactive summaries of the agency's goals and commitment to excellence.
- **Service Breakdown**: Dedicated visual segments for training, pay rates, and staff benefits.
- **Dynamic FAQ Engine**: An accordion-style interface providing instant answers to frequently asked questions about recruitment and compliance.
- **Corporate Branding**: Consistent use of Nurses Group colors, typography, and premium iconography.

### 3. Enquiry Support System
- **Real-Time Enquiry Form**: A simplified "Ask a Question" interface at the bottom of the page.
- **Validation Engine**: Ensures all visitor questions have a valid name, email, and message before submission.
- **Automated Confirmation**: Visitors receive an immediate, branded email confirming their question has been logged.

---

## 🔐 Phase 2: Security & Authentication
A multi-layered security system ensures that applicant data is protected and verified.

### 1. Secure Access
- **2FA Verification**: All logins require a 6-digit OTP (One-Time Password) sent via email, preventing unauthorized access even if passwords are leaked.
- **Alphanumeric Captcha**: A custom-built visual verification system to block "brute-force" and automated bot attacks.
- **Password Policies**: Enforces strong password requirements and secure storage logic.

### 2. Account Recovery
- **OTP-Based Reset**: A 3-step secure recovery flow (Request Code -> Verify Code -> Set New Password).
- **Session Protection**: Automatic session clearing on logout and token-based authentication for all dashboard actions.

---

## 📝 Phase 3: The Applicant Journey
From initial submission to profile management and interview tracking.

### 1. Job Application Portal
- **Unified Intake Form**: A clean, distraction-free interface for submitting contact details, job roles, and work preferences.
- **Dynamic Form Validation**: Real-time feedback on name formatting, email structure, and required fields.
- **PDF-Only Document Compliance**: Enforced file type restrictions (PDF only) and size limits (2MB) for CVs and certificates.

### 2. Personal Profile Vault
- **Profile Customization**: Applicants can update their phone numbers, current addresses, and personal demographics at any time.
- **Professional Credential Storage**: Secure fields for Degree/Qualification, University, NMC PIN, Visa Type, and Share Codes.
- **Live Editing Mode**: A toggleable edit state allowing for seamless updates without page reloads.

### 3. User Command Center
- **Application Roadmap**: A visual progress tracker showing exactly where the user stands in the recruitment funnel (e.g., Pending, Interviewing, Accepted).
- **Interactive Document Vault**: 
    - View document requests specifically targeted to the applicant (e.g., "Upload DBS Check").
    - Drag-and-drop or click-to-upload functionality.
    - Status badges (Pending vs. Uploaded) for every compliance item.
- **Meeting Room**: A centralized area to view upcoming interview dates, the name of the interviewer, and direct links to video calls (Zoom/Teams).
- **Notification Inbox**: A history of all messages and alerts sent by the HR team.

---

## 📊 Phase 4: HR Administrative Command Center
A high-performance environment for recruiters to manage talent at scale.

### 1. Applicant Intelligence Grid
- **Global Search & Filter**: Instant retrieval of any applicant by name, email, job role, or current status.
- **Compliance Visualizer**: Every candidate row features a "Compliance Bar" that fills up as they upload required documents.
- **Detail Drill-Down**: A comprehensive modal view covering the applicant’s entire history, professional profile, and uploaded documents.

### 2. Recruitment & Decision Workflow
- **Precision Interview Scheduling**: Tooling to set interview dates, select rounds (1st, 2nd, or Final), assign interviewers, and generate video links.
- **One-Click Document Requests**: A fast way to ask candidates for specific missing paperwork.
- **Final Decision Suite**: 
    - **Accept Button**: Automatically triggers a "Congratulations" email and updates the dashboard status.
    - **Reject Button**: Automatically triggers a professional rejection email and closes the application.
- **Candidate Communication**: Direct "Ask Question" tool to send custom messages to any applicant’s private dashboard.

### 3. Executive HR Analytics (Business Intelligence)
- **KPI Command Center**: Real-time cards displaying "Total Applications," "Velocity (Daily Volume)," "Top Geographic Source," and "In-Demand Role."
- **Application Momentum Chart**: A line graph showing the volume of new applicants over the last 7 days.
- **Geographic Bar Charts**: Visual breakdown of exactly where applicants are coming from (City-by-City).
- **Workplace Distribution (Doughnut Chart)**: Visual representation of which work locations (e.g., Poole, Yeovil) are most popular.
- **Position Popularity Analysis**: Horizontal bar chart identifying the most applied-for job categories.
- **Geographic Data Tables**: Granular breakdown of top application origins including quantity and percentage of the total database.

---

## 🎨 Phase 5: Design & Communication Standards
- **Premium Branded Emails**: Every system email uses a high-end HTML layout with the Nurses Group logo, consistent typography, and mobile-responsive design.
- **Universal Responsiveness**: Every page, dashboard, and modal is perfectly optimized for Desktop, Tablet, and Mobile.
- **Accessibility & UX**: High-contrast ratios, clear labels, and intuitive navigation paths to ensure ease of use for all applicants.
