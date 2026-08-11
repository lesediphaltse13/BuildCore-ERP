# BuildCore

**Construction Operations Management System — portfolio / enterprise prototype**

BuildCore is a full-stack construction-technology project designed around the operational needs of construction teams. It brings projects, site progress, workforce, equipment, materials, safety, finance, documents and reporting into one unified interface.

> **Project status:** Public portfolio prototype. The operational UI and workflows are demonstration-ready; authentication is still demo-oriented and must be hardened before any real production deployment.

## Highlights

- Executive operations dashboard
- Project and site-progress management
- Workforce and role-oriented access concepts
- Equipment and fleet tracking
- Material and procurement workflows
- Health & safety incident management
- Finance overview
- Document management and previews
- PDF / spreadsheet-oriented exports
- Notifications, audit concepts and management mode
- Responsive React interface
- ASP.NET Core Web API structure
- SQL Server schema and seed data

## Tech stack

### Frontend
- React 18
- Vite
- JavaScript
- Recharts
- Framer Motion
- Axios
- jsPDF
- Lucide React

### Backend
- ASP.NET Core Web API
- C# / .NET 10
- Entity Framework Core
- SQL Server

## Repository structure

```text
BuildCore/
├── backend/
│   └── BuildCore.Api/
├── database/
│   ├── schema.sql
│   └── seed.sql
├── docs/
├── frontend/
│   ├── src/
│   ├── .env.example
│   └── package.json
├── .gitignore
├── PUBLIC_RELEASE_AUDIT.md
└── README.md
```

## Run locally

### 1. Database

Create a SQL Server database named `BuildCoreDb`, then run:

```text
database/schema.sql
database/seed.sql
```

The included seed data is for local demonstration only.

### 2. Backend

Requirements: .NET 10 SDK and SQL Server.

```powershell
cd backend/BuildCore.Api
dotnet restore
dotnet run
```

The default local connection string targets SQL Server on `localhost`. Update configuration for your environment when required.

Useful development endpoints:

```text
http://localhost:5000/swagger
http://localhost:5000/health
```

Use the actual port printed by ASP.NET Core if it differs.

### 3. Frontend

Requirements: Node.js and npm.

```powershell
cd frontend
npm install
npm run dev
```

Copy the example environment file if you want to override the API URL:

```powershell
Copy-Item .env.example .env
```

Default API URL:

```text
http://localhost:5000/api
```

## Main modules

| Module | Purpose |
|---|---|
| Dashboard | Operational KPIs and high-level project visibility |
| Projects | Project records, status, budgets and progress |
| Site Progress | Site reporting, delays, hours lost and progress evidence |
| Workforce | Employee records, roles and workforce views |
| Equipment | Plant/equipment tracking and status updates |
| Materials | Materials, inventory and procurement-oriented workflows |
| Health & Safety | Incident recording and safety visibility |
| Finance | Financial overview and operational finance concepts |
| Documents | Upload/preview-oriented document workflows |
| Reports | PDF and spreadsheet-oriented reporting |
| Settings | Users, role permissions and organisation preferences |

## Security note

The current release intentionally remains a **portfolio prototype**. The authentication implementation includes demo-only behavior, including local account storage and placeholder token handling. Do not deploy this version with real users, credentials or confidential construction data.

Before production deployment, add at minimum:

- server-side user/account management
- modern password hashing
- signed JWT access tokens and refresh-token strategy
- ASP.NET Core authentication middleware and authorization policies
- secrets/environment management
- secure document storage
- database migrations and deployment automation
- automated unit/integration/security testing
- production logging and monitoring

See [`PUBLIC_RELEASE_AUDIT.md`](PUBLIC_RELEASE_AUDIT.md) for the current release assessment.

## Project purpose

BuildCore was created as a practical exploration of how modern full-stack software can bring fragmented construction operations into a single management experience. It demonstrates product thinking across interface design, workflow modelling, data structures, API architecture and operational reporting.

## Author

**Lesedi Phalatse**  
Software Developer · Systems Builder
