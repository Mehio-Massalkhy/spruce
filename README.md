# Spruce

Spruce is a housekeeping marketplace app built with React Native, Expo and Expo Router for the
Mobile Application Development with Expo project. It connects people who need their home cleaned
with vetted cleaning companies and independent cleaners in Beirut, and gives providers a studio to
manage their public listing and team.

The app is a full-stack project: the mobile app talks to a Node.js + Express API, which stores users,
listings and bookings in PostgreSQL through Prisma.

## The problem

Booking a home cleaner is usually a chain of phone calls and unanswered messages. Prices are opaque,
availability is unclear and independent cleaners have no easy way to be discovered next to larger
companies. Spruce makes the whole exchange visible: browse by distance, compare hourly rates and
ratings, check real working hours on a calendar, and book a specific cleaner for a specific number
of hours.

## Users

- **Customers** who want a one-off or regular clean and care about price, availability and trust.
- **Cleaning companies** who list their catalogue of cleaners, each with their own rate, nationality,
  profile and weekly schedule.
- **Independent cleaners** who list themselves, set their own hours and manage their own profile.

## Demo accounts

The backend seed script creates these accounts. Every account uses the password `cleanhome`.

| Login tab | Email | Who |
| --- | --- | --- |
| Customer | `rami@spruce.app` | Rami Fares, Achrafieh (has two sample bookings) |
| Independent | `rana@spruce.app` | Rana Khalil, Hamra (owns listing `p-2`) |
| Company | `hello@cedrushome.lb` | Cedrus Home Care, Achrafieh (owns listing `p-1`) |

The login screen has three separate doors: Customer, Independent and Company. Each tab lists only
its own demo account, and a "Use" button fills the form. New users can create a real account from
the same screen: **New to Spruce? Create an account**. Customers get an empty bookings list, and
providers get a new listing in their studio.

## What you can do

**As a customer**

1. Welcome screen with entry points for customers and providers.
2. Sign in or register with Zod-validated credentials.
3. Browse the providers from the API near Achrafieh, Beirut with search, company/independent
   filters, distance, hourly rate and working-day filters.
4. Open a company to see its catalogue, filtered by price per hour and availability, or open an
   independent cleaner's profile and weekly hours.
5. Pick a day on the availability calendar, choose a start time and hours (2–8), enter an address and
   confirm. The server checks the cleaner's working hours, blocks overlapping bookings and calculates
   the total (hourly rate × hours + $2 service fee).
6. Review upcoming and past bookings, reschedule a booking with the same calendar, or cancel it after
   a confirmation dialog.
7. Sign out from the account tab and return to the welcome screen.

**As a provider**

1. Sign in or register through the separate Independent or Company tab — the tab bar switches to
   Studio.
2. Upload a profile picture from the photo library (or keep an illustrated avatar), then edit the
   name, tagline, area, nationality, hourly rate, services and bio.
3. Independent cleaners also edit their weekly working hours; bookings can only start inside those
   windows.
4. Company accounts manage their team catalogue: add, edit and remove cleaners, each with a photo,
   nationality, rate, services, bio, availability toggle and weekly schedule.
5. Preview the public listing exactly as a client sees it.

## Screens and flow

```
Welcome → Login / Register (Customer / Independent / Company)
Customer:  Discover → Provider details → Book (calendar → time → hours → address) → Confirmation
           Discover ↔ Bookings → Booking details (edit / cancel) ↔ Account (sign out)
Provider:  Studio → Edit listing
                  → Add / edit team member
                  → Public listing preview
```

Navigation is handled entirely with Expo Router (nested stack, role-aware JavaScript tabs, dynamic
routes for providers, cleaners and bookings). Back navigation is available on every stacked screen.

## Project structure

```
src/                     Expo app
  app/                   Expo Router routes only
    (app)/(tabs)/        Discover, Bookings, Studio, Account
    (app)/provider/      Provider details and catalogue
    (app)/book/          Calendar + booking flow
    (app)/booking/       Booking details, edit and cancel
    login.tsx            Login and registration with three doors
    index.tsx            Welcome screen
  components/
    ui/                  Reusable primitives (Button, TextField, Calendar, Toast, Dialog, …)
    cards/               Provider, cleaner and booking cards
  context/               AppContext: session, token, catalogue, bookings and API actions
  lib/                   Types, API client, validation schemas, schedule helpers, theme
backend/                 Express API
  server.js              App entry: JSON parser, routes, error handler
  routes/                auth.js, providers.js, workers.js, bookings.js
  middleware/            auth.js (JWT), validation.js (Zod), errorHandler.js
  lib/                   prismaClient.js, serializers.js, booking.js (pricing/rules)
  prisma/                schema.prisma and seed.js
  prisma.config.js       Prisma 7 config (reads DATABASE_URL from .env)
backend/generated/       Prisma Client output (generated, not committed)
```

## Backend setup (local Express + PostgreSQL)

Use Node.js 24. The API uses Express 5, Zod, Prisma 7 with the `pg` adapter, `bcryptjs` and
`jsonwebtoken`, in the same style as the classroom MyTasks API.

1. Create a PostgreSQL database. For Supabase, copy the **Session pooler** connection string
   (port 5432) and URL-encode reserved characters in the password.
2. Install backend dependencies and create the environment file:

```bash
cd backend
npm install
cp .env.example .env
```

3. Fill in `backend/.env`:

```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@YOUR_HOST:5432/postgres"
JWT_SECRET="a long random string used to sign login tokens"
PORT=4000
```

4. Create the tables, generate the Prisma Client and add the seed data:

```bash
npx prisma db push
npx prisma generate
npm run seed
```

5. Start the API:

```bash
npm run dev        # or: npm start
```

The API runs at `http://localhost:4000`. `GET /` returns `{ "message": "Spruce API is running!" }`.
`npm run seed` is safe to run again: it skips when listings already exist. To start from an empty
database, run `npx prisma db push --force-reset` and then `npm run seed` again.

Do not commit `backend/.env`, `backend/node_modules` or `backend/generated`.

## Mobile app setup

In the project root:

```bash
npm install
npx expo start     # press w for web, or scan the QR code in Expo Go
# or
npm run web
```

The app reads the API address from `EXPO_PUBLIC_API_URL` (default `http://localhost:4000`).

- **Web:** no change needed when the backend runs on the same computer.
- **Android emulator:** set `EXPO_PUBLIC_API_URL=http://10.0.2.2:4000`.
- **Expo Go on a phone:** set it to your computer's LAN address, for example
  `EXPO_PUBLIC_API_URL=http://192.168.1.20:4000`, and make sure the phone is on the same network.

You can put `EXPO_PUBLIC_API_URL=...` in a `.env` file in the project root. Restart Expo after
changing it.

Typecheck:

```bash
npm run typecheck
```

## API reference

Errors always return JSON in the form `{ "error": "..." }` with an appropriate status code
(`400` invalid input or ID, `401` missing or invalid token, `403` not allowed, `404` not found,
`409` duplicate or conflict, `413` body too large, `500` unexpected error). The routes read the
token from `Authorization: Bearer <token>`.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/` | — | Health message |
| `POST` | `/auth/register` | — | Register a customer or provider (creates a listing for providers) |
| `POST` | `/auth/login` | — | Log in and receive a JWT (valid for 7 days) |
| `GET` | `/auth/me` | JWT | Current user from the token |
| `GET` | `/providers` | — | List all listings with their team |
| `GET` | `/providers/:id` | — | One listing with its team |
| `POST` | `/providers` | JWT (provider) | Create a listing (one per provider account) |
| `PATCH` | `/providers/:id` | JWT (owner) | Update a listing |
| `DELETE` | `/providers/:id` | JWT (owner) | Delete a listing that has no bookings |
| `GET` | `/providers/:providerId/workers` | — | List a company's team |
| `GET` | `/providers/:providerId/workers/:id` | — | One team member |
| `POST` | `/providers/:providerId/workers` | JWT (owner company) | Add a team member |
| `PATCH` | `/providers/:providerId/workers/:id` | JWT (owner company) | Update a team member |
| `DELETE` | `/providers/:providerId/workers/:id` | JWT (owner company) | Remove a team member |
| `GET` | `/bookings` | JWT | The signed-in user's bookings |
| `GET` | `/bookings/:id` | JWT (owner) | One booking |
| `POST` | `/bookings` | JWT | Create a booking (`cleanerId` is `c-<workerId>` or `p-<providerId>`) |
| `PATCH` | `/bookings/:id` | JWT (owner) | Reschedule or edit a booking |
| `DELETE` | `/bookings/:id` | JWT (owner) | Cancel a booking |

Examples:

```bash
# Register
curl -X POST http://localhost:4000/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Rami Fares","email":"rami@example.com","password":"password123","role":"customer"}'

# Login
curl -X POST http://localhost:4000/auth/login -H "Content-Type: application/json" \
  -d '{"email":"rami@example.com","password":"password123"}'

# Create a booking (use the token from login)
curl -X POST http://localhost:4000/bookings \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"cleanerId":"c-1","date":"2026-12-22","startTime":"10:00","hours":2,"address":"Sassine Building, Achrafieh, Beirut"}'
```

## Validation and data

- **Zod** validates every request body on the backend (register, login, listings, team members and
  bookings). Invalid input returns `400` with the first error message. The app also validates its
  forms with Zod and shows field errors before sending anything.
- **Authentication:** passwords are hashed with bcrypt before they are saved. Login compares the
  password with the hash and returns a JWT. The token is sent in the `Authorization` header and
  verified by backend middleware. Password hashes, database credentials and `JWT_SECRET` never
  leave the backend.
- **Permissions:** only the owner of a listing can edit or delete it, only the owner company can
  manage its team, and a booking can only be read, changed or deleted by the customer who made it.
  Other users get `403` (listings) or `404` (bookings) even if they change the ID in the request.
- **Business rules on the server:** a booking must fit the cleaner's weekly schedule, cannot overlap
  another booking with the same cleaner (`409`), and the total is calculated by the server from the
  cleaner's current rate.
- **Prisma models:** `User` (unique email, role, optional provider profile), `Provider` (one per
  provider owner, services and schedule), `Cleaner` (belongs to a provider, removed with it) and
  `Booking` (belongs to a user and a provider, optional cleaner reference, stores name snapshots so
  history stays readable if a cleaner is removed).
- **Local storage on the device:** AsyncStorage keeps only the login session (JWT token and basic
  user details) so the user stays signed in after a restart. Catalogue, listing edits, team changes
  and bookings always come from the API and PostgreSQL. Signing out clears the saved token.
- **App state:** React Context (`src/context/AppContext.tsx`) shares the signed-in user, token,
  catalogue and bookings between screens. Form state stays inside each screen.
- **Feedback:** loading states on buttons, inline errors from the API, empty states for empty
  bookings / empty teams / searches with no results, retry banners when the server is unreachable,
  and toasts after saves, bookings, cancellations and sign-out. Every destructive action asks first.

## Currency and locale

Prices are in USD and the app is localised for Beirut, Lebanon: the user's location is fixed at
Achrafieh, Beirut, distances are pre-set per provider, and provider names, areas, nationalities and
demo accounts use Levantine and wider MENA examples.

## Notes and limitations

- Backend deployment is not required. The API runs locally as described above; for Expo Go on a
  phone, set `EXPO_PUBLIC_API_URL` to the computer's LAN address.
- No payments are integrated. A booking records the total and the app says to arrange payment with
  the cleaner.
- Profile pictures are stored as compressed base64 strings in the database (resized to 480 px in the
  app). They are optional; providers can keep an illustrated avatar or monogram.
- The JWT is valid for 7 days. Signing out clears it on the device; the server does not keep a
  session list.
