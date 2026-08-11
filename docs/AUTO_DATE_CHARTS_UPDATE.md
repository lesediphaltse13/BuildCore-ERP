# BuildCore Auto Date Charts Update

## What changed

BuildCore charts now recognise time automatically from the system date and from each module record date.

## Analytics rules

- Daily charts show every day in the current month automatically.
- Monthly charts show January to December for the current year automatically.
- The dashboard current period label is generated from the device/server date.
- Empty days and months are kept in the chart with value `0`, so the graph does not jump or skip periods.
- Records are grouped using their real date fields, for example:
  - `createdAt`
  - `updatedAt`
  - `startDate`
  - `reportDate`
  - `incidentDate`
  - `date`

## Dashboard behaviour

- Revenue & Target: grouped by month for the current year.
- Safety Trend: grouped by day for the current month.
- Site reports and safety activity are grouped by exact day.
- Charts automatically roll over when the month/year changes.

## Health & Safety KPI rules

- Days without LTI: days since the latest LTI / Lost Time Injury record.
- Open Incidents: safety records with Incident, Near Miss or LTI type that are not closed.
- Toolbox Talks: toolbox talks recorded during the current month.
- PPE Compliance: passed PPE inspections divided by total PPE inspections.

## Tested

Frontend production build completed successfully with `npm run build`.
