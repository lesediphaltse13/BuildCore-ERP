# BuildCore Enterprise Quality Requirements

This file defines how BuildCore should perform before it is sold to construction companies. It uses the FURPS+ structure and ISO/IEC 25010-style quality attributes.

## 1. Functionality
- Dashboard must be read-only and calculate KPIs from module records.
- Every operational module must support create, read, update, delete, search, filter, export and audit history.
- Source modules: Projects, Site Progress, Workforce, Equipment, Materials, Safety, Finance, Documents, Reports and Settings.
- Documents and images must be uploaded to file storage; SQL must store metadata, URL, owner, version and approval status.
- Alerts must be generated from events such as equipment breakdown, low stock, safety incident, delayed project and budget overrun.

## 2. Usability
- The user must not need to zoom the browser to use the system.
- The system must work on laptop, desktop, tablet and phone.
- Popups must wrap fields and scroll when content is too long.
- Tables must scroll horizontally on small screens.
- Empty states must explain what action to take next.
- Management mode must enable actions inside modules only, never inside dashboard KPI cards.

## 3. Performance
- Dashboard response target: under 2 seconds for normal project loads.
- Lists must use pagination at 25 rows by default and 100 maximum.
- Images must be compressed before upload where possible.
- PDF and Excel generation must not block normal page navigation.
- Backend uses response compression and rate limiting.

## 4. Security
- Production must use HTTPS.
- Passwords must be hashed; no plain text passwords in production.
- Role-based access must control modules, buttons and destructive actions.
- File uploads must validate extension, file size and content type.
- Audit logs must record create, update, delete, login, logout, exports and permission changes.
- Security headers must be enabled on the backend.

## 5. Reliability
- Backend exposes `/health` and `/api/System/readiness`.
- Database must have daily backups in production.
- Frontend must show database connected/local mode status.
- Failed API writes must show a friendly error and not silently lose user actions.

## 6. Supportability
- Configuration must live in appsettings or environment variables, not hard-coded code.
- API must remain documented in Swagger.
- Each module should be separated enough to allow future mining, renewable energy or manufacturing variants.
- README must explain local setup, database setup and deployment.

## 7. Design Requirements
- Professional enterprise SaaS style.
- Dashboard is an executive control centre, not an editing screen.
- Orange/black BuildCore identity should remain consistent.
- Mobile navigation becomes bottom navigation.
- Sidebar collapse must remain visible on laptop/desktop.

## 8. Implementation Requirements
- React frontend, ASP.NET Core Web API backend, SQL Server database.
- Use environment-specific configuration.
- Use cloud storage for documents and images in production.
- Keep business rules in services/controllers, not only frontend state.

## 9. Interface Requirements
- Frontend consumes REST APIs under `/api`.
- Swagger remains enabled for development and demonstrations.
- Future integrations: Azure Blob Storage, email/SMS, Power BI, accounting/payroll systems.

## 10. Physical Requirements
- Minimum user device: modern Android phone, tablet, or laptop with current Chrome/Edge.
- Recommended site device: rugged Android tablet or phone with camera.
- Production hosting: Azure App Service + Azure SQL + Azure Blob Storage.
- Offline-first mobile app is recommended for Version 2 where sites have weak connectivity.
