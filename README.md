# AfyaQueue MVP — Community Clinic Queue & Slot Booking (SDG 3.8)

## Problem & Target Metric
Under **UN SDG 3.8 (Universal Health Coverage)**, community clinics and dispensaries often experience severe morning lobby congestion and unpredictable wait times because walk-in patients lack visibility into consultation capacity. **AfyaQueue** lets clinic staff publish time-boxed consultation slots and allows patients to book, view, and cancel visits online—targeting an **80% appointment completion rate** while preventing overbooking.

## Live Links
- **Frontend App (Vercel):** https://vercel.app
- **Backend API (Render):** https://onrender.com
- **Swagger API Docs:** https://onrender.com
- **GitHub Repository:** https://github.com/sadiki-amuri/afyaqueue-mvp

## Demo Accounts (Seeded Automatically on Empty DB)
- **Patient Demo:** `patient1@afyaqueue.test` / `Pass1234!`
- **Staff Demo:** `staff@afyaqueue.test` / `Pass1234!`

## Architecture & Stack
- **Backend:** NestJS, TypeScript, Mongoose (MongoDB Atlas), JWT + Role-Based Access Control (`patient` / `staff`), Swagger OpenAPI, Jest + Supertest.
- **Frontend:** React, TypeScript, Vite, React Router, responsive mobile-first UI (360px+).

## Run Locally (Under 15 Minutes)
1. **Backend:**
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run seed
   npm run start:dev
   ```
   API runs at `http://localhost:3000` and Swagger docs at `http://localhost:3000/api/docs`.

2. **Frontend:**
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
   Frontend runs at `http://localhost:5173`.

## Run Tests
```bash
cd backend
npm test
npm run test:e2e
```
