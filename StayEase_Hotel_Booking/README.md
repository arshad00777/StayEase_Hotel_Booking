# StayEase
React + Express + MySQL functional booking MVP.
## Windows / VS Code
1. Install Node.js 20+ and MySQL 8. Open this folder in VS Code.
2. In MySQL Workbench open database/schema.sql and execute all statements.
3. Terminal 1: `cd backend`, `Copy-Item .env.example .env`, edit .env with MySQL credentials, a random JWT secret of at least 32 characters, and an admin password of at least 12 characters. Run `npm install` then `npm run dev`.
4. Terminal 2 (from project root): `cd frontend`, `npm install`, `npm run dev`. Open http://localhost:5173.
5. Register as owner, add hotel and room. Log out and sign in using configured admin email/password; approve hotel. Register as customer and reserve a room. Owner can check in/out; customer can cancel before check-in and print receipt to PDF.
## Deployment
Deploy backend on a Node hosting service with a hosted MySQL database and environment variables. Set FRONTEND_ORIGIN to the Vercel site URL. Import repository root into Vercel, set VITE_API_URL to the deployed backend URL ending /api. Root vercel.json builds frontend. Do not commit .env.
## Scope and limitations
Payment is explicitly simulated or pay-at-hotel; no real money moves. PDF is browser print receipt, not tax invoice. No OTP, email, SMS, refunds, coupons, maps, AI chatbot, image upload, review UI or production monitoring. Hotel approval and booking flows implemented. Availability is conservative: counts all overlapping active bookings, may reject some valid multi-night bookings. Dates use UTC/server date; adapt to hotel timezone before production. No production security audit, rate limiting, automated integration tests or live deployment. Database schema must be installed first. Admin account seeded on backend startup if configured; choose a unique admin email before public signup.
