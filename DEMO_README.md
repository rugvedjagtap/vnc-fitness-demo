# VNC Fitness: local DEMO mode

The demo runs entirely in your browser with sample data. It needs NO Supabase,
NO .env.local file and NO login.

## Run it
    npm install        (first time only)
    npm run dev
Open http://localhost:3000/demo   (or click "Open the gym management DEMO" on the home page)

## What to show the owner
- Dashboard: summary cards, 7-day attendance chart, expiring members, absent members
- Members: add / edit / delete, search, filters, renew
- Memberships: expiry tracking, renewals, plan management (sample prices, editable)
- Payments: record demo payments, pending dues, mark paid, CSV download
- Attendance: daily records, manual check-in, CSV download
- QR check-in: rotating demo code + simulated phone (valid, expired, duplicate, expired-member cases)
- Trainers: profiles and assigned members
- Enquiries: follow-up status, convert an enquiry into a member
- Analytics: revenue chart, attendance chart, membership statistics

## Good to know
- Data is saved in this browser (localStorage). "Reset demo data" in the sidebar restores the original sample data.
- Clearing browser data also resets the demo. A different browser starts with fresh sample data.
- The QR pattern is NOT a real scannable QR code, and payments are NOT real. Both are labelled in the app.
- Names, phone numbers, prices and trainers are invented sample values.

## What changed in the existing project
Only 2 existing files were edited; everything else is new:
1. src/middleware.ts  - lets /demo skip the login checks, and stops the app crashing when .env.local is missing
2. src/app/page.tsx   - adds the "Open the gym management DEMO" button
New folders: src/app/demo, src/components/demo, src/lib/demo
supabase/schema.sql and all login/Supabase code are untouched.

## Removing demo mode later
Delete src/app/demo, src/components/demo, src/lib/demo, DEMO_README.md,
remove the "DEMO MODE" block at the top of src/middleware.ts,
and remove the demo button from src/app/page.tsx.
