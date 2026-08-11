# BuildCore Public Release Audit

## Release position

BuildCore is suitable to publish as a **portfolio / enterprise prototype** showing construction-operations workflows, dashboard design, role-oriented UI, reporting, documents, safety, workforce, equipment, materials and project-management concepts.

It should **not yet be described as production-ready SaaS** because authentication and account storage still include demo-oriented implementation choices.

## Fixed for this public package

- Removed tracked `frontend/node_modules` content from the release package.
- Removed Visual Studio `.vs` state.
- Removed .NET `bin` and `obj` build output.
- Removed generated frontend `dist` output.
- Added a root `.gitignore`.
- Added `frontend/.env.example`.
- Replaced internal package-mirror URLs in `package-lock.json` with public npm registry URLs.
- Kept source code, database scripts and project documentation intact.

## Important security limitations in the current code

1. `AuthController` compares the submitted password directly with the `PasswordHash` field.
2. The login endpoint currently returns a placeholder `demo-jwt-token` rather than issuing a signed JWT.
3. The frontend stores demo user-account records, including passwords, in browser local storage through the local data layer.
4. The SQL seed includes a known demonstration password.
5. `UseAuthorization()` exists, but the API currently does not configure a complete JWT authentication pipeline in `Program.cs`.

These are acceptable only for a clearly labelled local/demo prototype. Before real client deployment, implement server-side account creation, password hashing, JWT authentication, authorization policies, secret management, secure persistent storage and integration/security tests.

## Recommended GitHub description

> Full-stack construction operations management prototype built with React, ASP.NET Core and SQL Server. Includes projects, workforce, equipment, materials, safety, finance, documents, reporting, role-based UI concepts and enterprise dashboard workflows.

## Recommended repository topics

`react` `aspnet-core` `dotnet` `sql-server` `construction-tech` `erp` `dashboard` `full-stack` `portfolio-project`

## Public-release checklist

- [x] Remove dependency/build folders from repository package
- [x] Add `.gitignore`
- [x] Add `.env.example`
- [x] Remove environment-specific npm registry references
- [x] Review repository for obvious credentials/secrets
- [ ] Replace demo auth with real hashed-password + JWT flow
- [ ] Run `dotnet build -c Release` on a machine with .NET 10 SDK
- [ ] Run `npm ci && npm run build` on a clean machine
- [ ] Add 4–8 polished screenshots to `docs/screenshots/`
- [ ] Add a short demo GIF/video link to README
- [ ] Deploy frontend + API + database demo
- [ ] Publish LinkedIn launch post
