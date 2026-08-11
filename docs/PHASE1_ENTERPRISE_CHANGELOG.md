# Phase 1 Enterprise Change Log

## Changed in this update
- Dashboard KPI cards are fixed as read-only display cards.
- KPI values calculate from module state and are not directly editable.
- Startup data is clean by default; records begin at zero until users add module data.
- Sidebar and modal responsive rules were strengthened.
- Backend now includes health/readiness endpoints, rate limiting, response compression, security headers and configurable CORS.
- Added enterprise quality requirements covering functionality, usability, performance, security, reliability, supportability, design, implementation, interface and physical requirements.

## Next implementation step
Move remaining localStorage behavior into SQL-backed APIs for all modules, then add audit logs and real RBAC enforcement.
