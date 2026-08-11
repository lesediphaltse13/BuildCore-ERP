export const pageDefinitions = {
  dashboard: { label: 'Executive Dashboard', path: '/dashboard', permission: 'Dashboard' },
  projects: { label: 'Projects', path: '/projects', permission: 'Projects' },
  progress: { label: 'Site Progress', path: '/progress', permission: 'Site Progress' },
  workforce: { label: 'Workforce', path: '/workforce', permission: 'Workforce' },
  equipment: { label: 'Equipment & Fleet', path: '/equipment', permission: 'Equipment' },
  materials: { label: 'Materials', path: '/materials', permission: 'Materials' },
  safety: { label: 'Health & Safety', path: '/safety', permission: 'Health & Safety' },
  finance: { label: 'Finance', path: '/finance', permission: 'Finance' },
  documents: { label: 'Documents', path: '/documents', permission: 'Documents' },
  reports: { label: 'Reports', path: '/reports', permission: 'Reports' },
  settings: { label: 'Settings', path: '/settings', permission: 'Settings' },
};

export const roleDefaults = {
  'Super Admin': ['All modules', 'Dashboard', 'Projects', 'Site Progress', 'Workforce', 'Equipment', 'Materials', 'Health & Safety', 'Finance', 'Documents', 'Reports', 'Settings', 'Create', 'Edit', 'Delete', 'Approve', 'Export', 'User management'],
  Director: ['Dashboard', 'Projects', 'Finance', 'Documents', 'Reports', 'Approve', 'Export'],
  'Project Manager': ['Dashboard', 'Projects', 'Site Progress', 'Workforce', 'Equipment', 'Materials', 'Documents', 'Reports', 'Create', 'Edit', 'Approve', 'Export'],
  'Site Manager': ['Dashboard', 'Site Progress', 'Workforce', 'Equipment', 'Materials', 'Create', 'Edit', 'Export'],
  Foreman: ['Dashboard', 'Site Progress', 'Workforce', 'Create', 'Edit'],
  'Safety Officer': ['Dashboard', 'Health & Safety', 'Site Progress', 'Documents', 'Reports', 'Create', 'Edit', 'Export'],
  'HR Officer': ['Dashboard', 'Workforce', 'Reports', 'Create', 'Edit', 'Export'],
  'Finance Officer': ['Dashboard', 'Finance', 'Documents', 'Reports', 'Create', 'Edit', 'Approve', 'Export'],
};

export function getCurrentUser() {
  try {
    const user = JSON.parse(localStorage.getItem('buildcore-user'));
    return user && user.role ? user : null;
  } catch {
    return null;
  }
}

export const roleAliases = {
  Admin: 'Super Admin',
  Administrator: 'Super Admin',
  'Project Director': 'Director',
  Manager: 'Project Manager',
  'Mine Manager': 'Project Manager',
};

export function normaliseRoleName(role = '') {
  return roleAliases[role] || role;
}

export function getRoleRecord(rolePermissions = [], role = '') {
  const normalized = normaliseRoleName(role);
  return rolePermissions.find((r) => r.role === normalized) || { role: normalized, permissions: [] };
}


export function can(rolePermissions = [], role = 'Viewer', permission = '') {
  const found = getRoleRecord(rolePermissions, role);
  const permissions = found.permissions || [];
  if (permissions.includes('All modules') || permissions.includes('*')) return true;
  return permissions.includes(permission);
}

export function canAccessPage(rolePermissions = [], role = 'Viewer', pageKey = '') {
  const page = pageDefinitions[pageKey];
  if (!page) return false;
  return can(rolePermissions, role, page.permission);
}

export function canPerform(rolePermissions = [], role = 'Viewer', action = '') {
  return can(rolePermissions, role, action);
}

export function canManagePage(rolePermissions = [], role = 'Viewer', pageKey = '') {
  if (!canAccessPage(rolePermissions, role, pageKey)) return false;
  return canPerform(rolePermissions, role, 'Create') || canPerform(rolePermissions, role, 'Edit') || canPerform(rolePermissions, role, 'Delete') || canPerform(rolePermissions, role, 'Approve');
}

export function allowedPageKeys(rolePermissions = [], role = 'Viewer') {
  return Object.keys(pageDefinitions).filter((key) => canAccessPage(rolePermissions, role, key));
}

export function defaultPathForRole(rolePermissions = [], role = 'Viewer') {
  if (canAccessPage(rolePermissions, role, 'dashboard')) return '/dashboard';
  const first = allowedPageKeys(rolePermissions, role)[0];
  return first ? pageDefinitions[first].path : '/login';
}

export function usersByRole(userAccounts = [], role = '') {
  return userAccounts.filter((u) => u.role === role);
}
