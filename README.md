# Smart Clinic System

A complete clinic appointment management platform that provides patients with a fast booking experience and clinic staff with a secure dashboard for reception operations and doctor management.

The project supports Arabic and English with automatic RTL/LTR layouts and uses live PostgreSQL data instead of hardcoded records.

## Overview
![preview](/public//overview/Screenshot%20(606).png)
![preview](/public//overview//Screenshot%20(607).png)

The project includes a public interface for browsing doctors, booking appointments, and looking up existing bookings, along with a protected administrative area for reception staff to manage the daily schedule and medical team.

**Default local URL:** `http://localhost:3000`

## Features

### Booking and Discovery

- Doctor directory with portraits, specialties, biographies, and consultation fees.
- Search by name, specialty, or biography, with specialty filtering.
- Appointment selection across the next seven days.
- Clear display of each doctor's working days, available slots, and booked slots.
- Prevents bookings outside the doctor's configured working days.
- Prevents duplicate bookings for the same doctor, date, and time.
- Generates a unique booking reference in the `CLN-####` format.
- Detailed digital ticket containing patient, doctor, date, time, and status information.
- Readable QR code inside the ticket with print and save support.
- Immediate optimistic feedback while changing booking dates.

### Booking Lookup

- Search using a booking reference such as `CLN-4821`.
- Search using the registered patient phone number.
- Displays doctor, status, date, time, and patient information.
- Opens the matching digital ticket directly.

### Reception and Administration

- Secure staff authentication with Better Auth.
- Protected administrative routes that redirect unauthorised users to sign-in.
- Daily KPIs for total, confirmed, pending, and cancelled appointments.
- Schedule filtering by date and appointment status.
- Status updates across `pending`, `confirmed`, `completed`, and `cancelled`.
- Reception view with booking reference, patient name, phone number, doctor, time, and status.
- Direct phone links for contacting patients from the schedule.
- Doctor creation, editing, and deletion.
- Arabic and English names, specialties, and biographies.
- Configurable consultation fees, working days, and public booking availability.

### Interface and Internationalisation

- Native Arabic interface with RTL support and complete English support with LTR layout.
- Responsive design for mobile, tablet, and desktop screens.
- Dedicated Arabic, English, and monospaced fonts.
- Loading states and skeleton placeholders throughout the application.
- Clear feedback for slot conflicts, missing results, and booking errors.
- Dedicated loading, error, and not-found states.

### Database and Architecture

- PostgreSQL with Neon Serverless over an HTTP connection.
- Drizzle ORM and Drizzle Kit for typed database models and migrations.
- Separate tables for users, sessions, accounts, verification records, doctors, and appointments.
- Partial unique index preventing multiple active bookings for the same doctor, date, and time.
- Zod validation for booking and doctor data on the server.
- Next.js Server Components, Server Actions, and React 19.
- Initial clinic data available through a database seed script.

## Technologies

| Area | Technology |
|---|---|
| Framework | Next.js 16, React 19, TypeScript |
| Rendering and state | Server Components, Server Actions, React transitions |
| Database | PostgreSQL, Neon Serverless |
| ORM | Drizzle ORM, Drizzle Kit |
| Authentication | Better Auth |
| Validation | Zod |
| Internationalisation | next-intl |
| Styling | Tailwind CSS 4, shadcn/base UI, Lucide React |
| Dates and calendar | date-fns, React Day Picker |
| QR codes and printing | qrcode.react |
| Package manager | pnpm |

## Project Structure

```text
app/
├── [locale]/                 # Arabic and English routes
│   ├── (public)/             # Home, booking, ticket, and lookup pages
│   ├── admin/                # Reception dashboard and doctor management
│   ├── login/                # Staff sign-in
│   ├── layout.tsx            # RTL/LTR direction, fonts, and translations
│   └── not-found.tsx
├── api/auth/[...all]/        # Better Auth endpoints
├── components/
│   ├── Admin/                # Schedule, filters, KPIs, and doctor management
│   ├── Doctors/              # Doctor directory and search
│   ├── book/                 # Date and time selection
│   ├── lookup/               # Appointment lookup
│   ├── public/               # Navigation and public interface
│   └── ui/                   # Shared components
├── db/
│   ├── index.ts              # PostgreSQL/Neon connection
│   ├── schema.ts             # Drizzle models, relations, and unique index
│   ├── queries.ts            # Database read and write operations
│   └── seed.ts               # Initial data and default administrator
├── i18n/                     # next-intl configuration and navigation
├── lib/
│   ├── actions.ts            # Booking, administration, and authentication actions
│   ├── auth.ts               # Better Auth configuration
│   ├── slots.ts              # Working days, time slots, and date helpers
│   └── validators.ts         # Zod schemas and fixed options
└── messages/
    ├── ar.json               # Arabic strings
    └── en.json               # English strings
```

## Requirements

- Node.js 20 or later.
- pnpm 12 or later.
- A PostgreSQL database; Neon is recommended.
- Environment variables for the database and authentication configuration.

## Local Installation and Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Copy the example file to `.env.local`, then add the database and authentication values:

```bash
cp .env.example .env.local
```

Set the main variables:

```env
DATABASE_URL="postgresql://..."
BETTER_AUTH_SECRET="a-long-random-secret"
BETTER_AUTH_URL="http://localhost:3000"
```

For Neon, use `DATABASE_URL` or `DATABASE_URL_UNPOOLED` according to the connection setup for your project.

### 3. Create the database tables

```bash
pnpm drizzle-kit push
```

This publishes the Drizzle schema from `app/db/schema.ts` to the connected database.

### 4. Load initial data

```bash
pnpm db:seed
```

The seed script creates a default administrator if the database has no users and creates sample doctors and appointments if the doctor table is empty.

Default administrator credentials:

```text
Email: admin@clinic.com
Password: 123456
```

> For local demonstration and testing only. Change the password and remove sample data before production use.

### 5. Start the development server

```bash
pnpm dev
```

Open `http://localhost:3000/ar` for Arabic or `http://localhost:3000/en` for English.

## Project Commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Start the built production application |
| `pnpm lint` | Run ESLint |
| `pnpm db:seed` | Create initial users and sample data |
| `pnpm drizzle-kit push` | Synchronise the database schema |

## Main Routes

| Route | Description |
|---|---|
| `/ar` or `/en` | Home page and doctor directory |
| `/ar/book/[doctorId]` | Appointment booking for a specific doctor |
| `/ar/lookup` | Booking lookup by reference or phone |
| `/ar/ticket/[bookingRef]` | Digital ticket and QR code |
| `/ar/login` | Reception staff sign-in |
| `/ar/admin` | Schedule and operational KPIs |
| `/ar/admin/doctors` | Doctor management |
| `/api/auth/*` | Better Auth endpoints |

## Appointment Status Model

Appointments use one of the following statuses:

- `pending`: Awaiting confirmation.
- `confirmed`: Confirmed by reception staff.
- `completed`: The visit was completed.
- `cancelled`: The appointment was cancelled.

The partial unique index on `(doctorId, appointmentDate, timeSlot)` prevents more than one active booking for the same slot. Booking logic also detects and reports slot conflicts to the user.

## Deployment on Vercel

1. Connect the repository to a Vercel project.
2. Add `DATABASE_URL`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL` to the environment variables.
3. Set `BETTER_AUTH_URL` to the final HTTPS site address.
4. Synchronise the database schema with the production database.
5. Run `pnpm build` to verify the production build.
6. Deploy the project through Vercel.

## Production Considerations

- Do not use the sample administrator credentials in production.
- Use a long, random secret for `BETTER_AUTH_SECRET`.
- Enable regular backups for the PostgreSQL database.
- Review user roles and session data as the staff team grows.
- Replace sample addresses, images, and clinic data with real clinic information before launch.
