# FloodResponse — Flood Rescue Resource Optimization Platform

A full-stack emergency coordination application built with **Next.js App Router, TypeScript, Prisma, SQLite and React Leaflet**. Citizens can submit geolocated flood rescue requests. Operators can review active demand on a map, see nearby requests grouped into operational clusters, update request status and maintain a rescue-resource inventory.

> **Safety notice:** This is an academic demonstration and coordination aid, not a certified emergency dispatch system. It does not contact emergency services, guarantee rescue, validate field conditions or automatically dispatch teams. In a real emergency, contact your local emergency number. Verify all locations and resource availability with field teams before deployment.

## Features

### Citizen experience
- Create an account and sign in securely (passwords are hashed with bcrypt).
- Submit a rescue request with contact details, number of people, emergency category, severity, description and location.
- Use browser geolocation (with permission) or manually enter latitude and longitude.
- View rescue demand on an interactive OpenStreetMap map.

### Operator / administrator experience
- Overview cards for active requests, people affected, rescue clusters and resolved cases.
- Interactive map with severity-colored markers and request details.
- Distance-based request clustering using the Haversine formula (default radius: 2 km).
- Change request status (Pending → Assigned → In progress → Resolved / Cancelled).
- Maintain inventory records for boats, medical teams, supplies, vehicles and shelters.
- Add resource groups and track total versus available quantity.

### Engineering / guideline coverage
- Next.js App Router and TypeScript.
- Server-side API routes and database persistence with Prisma + SQLite.
- Session authentication using signed JWT in an HttpOnly cookie.
- Input validation with Zod; password hashing with bcryptjs.
- Responsive layouts for desktop, tablet and mobile.
- `.env.example`, Git ignore rules, seed script and deployment build scripts.
- GitHub-ready source tree and this setup/usage guide.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, TypeScript |
| Styling | Responsive custom CSS |
| Authentication | bcryptjs + jose JWT + HttpOnly cookie |
| API | Next.js Route Handlers |
| Database | SQLite (local development) + Prisma ORM |
| Validation | Zod |
| Map | React Leaflet + OpenStreetMap |
| Icons | lucide-react |

## Requirements

- Node.js 20.9 or later (Node.js 22 LTS recommended)
- npm 10 or later
- Internet access for the initial package installation and OpenStreetMap map tiles
- Git (recommended for version control)

## Installation and setup (Windows PowerShell)

1. Extract the ZIP file.
2. Open PowerShell or the VS Code terminal in the extracted `flood-rescue-platform` folder.
3. Install the declared dependencies:

   ```powershell
   npm install
   ```

4. Create your local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

5. Open `.env` and replace `JWT_SECRET` with a long random secret (at least 32 characters). Keep `.env` private and never commit it.
6. Generate the Prisma client and create the local SQLite database:

   ```powershell
   npm run db:generate
   npm run db:push
   ```

7. Add demonstration users, sample rescue requests and sample resources:

   ```powershell
   npm run db:seed
   ```

8. Start the development server:

   ```powershell
   npm run dev
   ```

9. Open **http://localhost:3000** in your browser.

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Administrator | `admin@floodrescue.demo` | `Rescue@123` |
| Citizen | `citizen@floodrescue.demo` | `Rescue@123` |

Change demo credentials and use a secure secret before any public deployment. The seed script creates these users only as local demo data.

## Available commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start local development server |
| `npm run build` | Generate Prisma client and create production build |
| `npm run start` | Start production server after build |
| `npm run lint` | Run TypeScript type checking |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Sync Prisma schema to SQLite database |
| `npm run db:migrate` | Create/apply a development migration |
| `npm run db:seed` | Insert demo data |
| `npm run db:studio` | Open Prisma Studio database GUI |

## Main application routes

| Route | Description | Access |
|---|---|---|
| `/login` | Sign in | Public |
| `/register` | Create citizen account | Public |
| `/dashboard` | Operational overview, map and clusters | Signed-in users |
| `/requests/new` | Submit a rescue request | Signed-in users |
| `/resources` | View resource inventory; add records as admin | Signed-in users / admin write |

## API routes

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Register a citizen |
| `POST` | `/api/auth/login` | Authenticate and create session |
| `POST` | `/api/auth/logout` | End session |
| `GET` | `/api/auth/me` | Current signed-in user |
| `GET`, `POST` | `/api/requests` | List and create rescue requests |
| `PATCH` | `/api/requests/:id` | Update status/severity (admin only) |
| `GET`, `POST` | `/api/resources` | List resources / add resource (admin only) |

## Rescue clustering logic

The clustering module calculates great-circle distance between two latitude/longitude points with the Haversine formula. It groups requests within a configurable radius (2 km by default), calculates each cluster's approximate center and sums the number of people in each cluster. Clusters are sorted by the number of affected people to help operators review high-demand areas first.

This is a simple greedy proximity grouping algorithm suitable for demonstrating the concept. It is not a vehicle-routing solver and does not account for flood depth, road closures, boat access, travel time, team skills or changing water levels. Those constraints should be added and verified before real operational use.

## Database models

- **User** — name, unique email, password hash and role.
- **RescueRequest** — contact details, people count, emergency type, severity, coordinates, address, status and submitting user.
- **Resource** — resource name/type, total quantity, available quantity, base location and status.

SQLite is configured for simple local setup. For a production deployment, use a managed PostgreSQL database, update the Prisma datasource provider and `DATABASE_URL`, run migrations, and configure backups and access controls.

## GitHub version control

Create a repository on GitHub, then from this project folder run:

```bash
git init
git add .
git commit -m "Initial FloodResponse platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/flood-rescue-platform.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username. Do not add `.env`, database files, credentials or `node_modules` to Git. The included `.gitignore` excludes them.

Suggested future commit messages:
- `feat: add citizen authentication`
- `feat: implement geolocated rescue requests`
- `feat: add request clustering and map view`
- `feat: add resource inventory management`
- `docs: add setup and deployment instructions`

## Deployment readiness checklist

- [ ] Set a strong `JWT_SECRET` in the hosting provider's environment variables.
- [ ] Configure a production PostgreSQL database and update Prisma configuration.
- [ ] Run Prisma migrations as part of deployment.
- [ ] Replace demo credentials and remove demo seed data from production.
- [ ] Enforce HTTPS and review cookie/security settings.
- [ ] Add rate limiting, audit logs, monitoring, backups and abuse reporting.
- [ ] Add authorization rules so citizens can only access their own records where appropriate.
- [ ] Validate phone numbers and location accuracy; protect sensitive personal/location data.
- [ ] Test on mobile devices and verify the deployment build.

## Project structure

```text
flood-rescue-platform/
├── app/
│   ├── api/                 # Auth, requests and resources API routes
│   ├── dashboard/           # Operations dashboard
│   ├── login/               # Login page
│   ├── register/            # Registration page
│   ├── requests/new/        # Citizen rescue request form
│   ├── resources/           # Resource inventory
│   ├── globals.css          # Responsive UI styles
│   └── layout.tsx           # Root layout and metadata
├── components/              # Sidebar, auth form and map
├── lib/                     # Prisma client, auth and clustering logic
├── prisma/                  # Database schema and seed script
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## License

For academic and demonstration use. Add an appropriate open-source license before publishing for reuse.


## Data accuracy and manual operations

The seed command creates demo login accounts only. It does **not** create sample rescue victims or invent resource stock quantities. Citizens submit their own rescue requests from **Submit rescue request**, including their name, phone number, address/landmark and GPS coordinates. Operators can review those details on the dashboard; the phone number is a clickable call link.

Administrators add resource records manually from **Resources → Add resource**. Enter the actual total and available quantity confirmed by the responsible station/team. Available quantity cannot exceed total quantity. Administrators can remove an obsolete resource record.

If this database was seeded with the earlier sample data and you want to clear those old demo requests and resources, run this PowerShell command once (it permanently deletes all rescue request and resource rows in the configured database):

```powershell
$env:RESET_DEMO_DATA='true'; npm run db:seed; Remove-Item Env:RESET_DEMO_DATA
```

Only run that cleanup on a development database when you are certain you do not need its existing records.
