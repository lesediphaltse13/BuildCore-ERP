# BuildCore v1.0 Enterprise Architecture

This release moves BuildCore away from page-only logic and toward reusable product engines.

## Frontend engines

- `analyticsEngine.js` calculates dashboard KPIs, monthly graphs, Health & Safety KPIs, and executive summaries.
- `notificationEngine.js` standardises info, success, warning, and danger alerts.
- `auditEngine.js` records who changed what, when, and in which module.
- `searchEngine.js` builds one global search index across projects, workers, equipment, materials, documents, finance, and alerts.
- `workflowEngine.js` defines project, safety, equipment, document, and finance workflow stages.
- `permissionEngine.js` supports permission checking and role/user grouping.

## Backend services

- `DashboardAnalyticsService` centralises executive dashboard calculations.
- `AuditService` provides a single place to write audit records.
- `AuditController` exposes recent audit logs.
- `NotificationsController` exposes alert/notification records.

## Product behaviour

- Dashboard KPIs are read-only and calculated from module records.
- Graphs recognise the current month and use rolling 12-month buckets.
- Equipment status changes create alerts.
- Safety records drive Health & Safety KPIs.
- Material low stock creates warnings.
- User, role, document, project, site report, and module changes create audit events.
- Approval queue is ready for the next workflow sprint.

## Next production step

After this architecture baseline, the next commercial step is to connect the new backend audit/notification/approval models to SQL migrations and enforce permissions at controller level.
