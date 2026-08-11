# BuildCore Live Graphs and Health & Safety KPI Update

## What changed
- Dashboard charts no longer use hardcoded chart data.
- Graphs group system records into the trailing 12 months using each record date.
- The current month/year is detected automatically from the browser date.
- Health & Safety KPI cards now calculate from recorded safety data.

## Health & Safety KPI logic

### Days without LTI
Reads the latest record where type/title/description contains `LTI`, `Lost Time Injury`, or `lost-time`.
Calculation: today minus latest LTI record date. If no LTI exists, it displays 0 and says no LTI history exists yet.

### Open Incidents
Counts records whose type is Incident, LTI, or Near Miss and status is not Closed.

### Toolbox Talks
Counts records with type Toolbox Talk recorded in the current month and year.

### PPE Compliance
Counts PPE Inspection records. Compliance = Passed PPE inspections / Total PPE inspections × 100.

## Dashboard graph logic
Dashboard charts use data from Projects, Finance, Workforce and Health & Safety.
- Revenue & Target: finance records and project budgets grouped by month.
- Project Mix: project sector/status groups.
- Workforce by Trade: employee trade/role groups.
- Safety Trend: monthly danger/warning/safety events.
