# AfyaQueue — Community Clinic Appointment & Queue MVP

## Problem Statement (SDG 3 — Target 3.8: Access to Essential Health Services)
Community clinic patients struggle to book same-day dispensary visits without waiting in long physical lines because clinics lack a simple digital slot-booking system. My MVP lets patients book available clinic time slots and lets clinic staff manage daily appointments from start to finish. I will know it helps when at least 80% of booked appointments are completed on schedule with reduced lobby wait times.

## Core Workflow
1. **Clinic Staff** creates available consultation time slots (date, time window, department, capacity).
2. **Patient** registers/logs in, filters and browses available slots (paginated), and books a slot.
3. **Patient** views or cancels only their own appointments.
4. **Clinic Staff** views scheduled appointments and marks visits as `completed`.

## Tech Stack
- **Database:** MongoDB + Mongoose
- **Backend:** NestJS + TypeScript + Swagger + Passport JWT
- **Frontend:** React + TypeScript (Responsive 360px+ mobile-first UI)
