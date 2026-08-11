# BuildCore Role & Permission Guard Update

This update fixes the login/permission issue where every user could access every page.

## What changed

- Sidebar now only displays pages allowed for the signed-in user's role.
- Routes are protected. Users cannot type a restricted URL to open a blocked page.
- Management Mode only works on pages where the user's role has Create, Edit, Delete, or Approve permissions.
- Unauthorized users are redirected to their first allowed page.
- Role aliases were added for older stored users, for example `Project Director` maps to `Director`.
- `react-is` was added to dependencies to support Recharts builds reliably.

## Default page access

- Super Admin: all pages and all actions.
- Director: Dashboard, Projects, Finance, Documents, Reports.
- Project Manager: Dashboard, Projects, Site Progress, Workforce, Equipment, Materials, Documents, Reports.
- Site Manager: Dashboard, Site Progress, Workforce, Equipment, Materials.
- Foreman: Dashboard, Site Progress, Workforce.
- Safety Officer: Dashboard, Health & Safety, Site Progress, Documents, Reports.
- HR Officer: Dashboard, Workforce, Reports.
- Finance Officer: Dashboard, Finance, Documents, Reports.

## Testing checklist

1. Login as Super Admin and confirm all pages display.
2. Create a Finance Officer account and login.
3. Confirm only Dashboard, Finance, Documents, and Reports display.
4. Try manually opening `/projects`; the app must redirect away.
5. Login as Safety Officer and confirm Finance is blocked.
6. Confirm Management Mode is locked on pages where the role has no edit rights.
