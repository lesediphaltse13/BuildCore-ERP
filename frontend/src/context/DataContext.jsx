import React from "react";
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import http from '../api/http.js';
import { calculateDashboardCharts, calculateDashboardKpis, calculateHealthSafetyKpis, executiveSummary } from '../engines/analyticsEngine.js';
import { buildAlert } from '../engines/notificationEngine.js';
import { createAuditEntry } from '../engines/auditEngine.js';
import { buildSearchIndex, search } from '../engines/searchEngine.js';
import { workflowTemplates } from '../engines/workflowEngine.js';

const DataContext = createContext(null);
const LS_KEY = 'buildcore-enterprise-release-v1';

const initialRolePermissions = [
  { role: 'Super Admin', users: [], permissions: ['All modules', 'Dashboard', 'Projects', 'Site Progress', 'Workforce', 'Equipment', 'Materials', 'Health & Safety', 'Finance', 'Documents', 'Reports', 'Settings', 'Create', 'Edit', 'Delete', 'Approve', 'Export', 'User management'] },
  { role: 'Director', users: [], permissions: ['Dashboard', 'Projects', 'Finance', 'Documents', 'Reports', 'Approve', 'Export'] },
  { role: 'Project Manager', users: [], permissions: ['Dashboard', 'Projects', 'Site Progress', 'Workforce', 'Equipment', 'Materials', 'Documents', 'Reports', 'Create', 'Edit', 'Approve', 'Export'] },
  { role: 'Site Manager', users: [], permissions: ['Dashboard', 'Site Progress', 'Workforce', 'Equipment', 'Materials', 'Create', 'Edit', 'Export'] },
  { role: 'Foreman', users: [], permissions: ['Dashboard', 'Site Progress', 'Workforce', 'Create', 'Edit'] },
  { role: 'Safety Officer', users: [], permissions: ['Dashboard', 'Health & Safety', 'Site Progress', 'Documents', 'Reports', 'Create', 'Edit', 'Export'] },
  { role: 'HR Officer', users: [], permissions: ['Dashboard', 'Workforce', 'Reports', 'Create', 'Edit', 'Export'] },
  { role: 'Finance Officer', users: [], permissions: ['Dashboard', 'Finance', 'Documents', 'Reports', 'Create', 'Edit', 'Approve', 'Export'] },
];

function normaliseRolePermissions(saved = []) {
  return initialRolePermissions.map((base) => {
    const old = saved.find((r) => r.role === base.role);
    if (!old) return base;
    const merged = [...new Set([...(old.permissions || []), ...(base.permissions || [])])];
    return { ...base, ...old, permissions: merged, users: old.users || base.users || [] };
  });
}

function loadLocal() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || null; } catch { return null; }
}
function saveLocal(data) { localStorage.setItem(LS_KEY, JSON.stringify(data)); }

function coerceDate(value, fallbackId) {
  if (value) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  if (typeof fallbackId === 'number' && fallbackId > 1000000000000) {
    const parsed = new Date(fallbackId);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return new Date().toISOString();
}
function newId() { return Date.now() + Math.floor(Math.random() * 1000); }

function normaliseProject(p) {
  const id = p.id ?? p.Id ?? newId();
  return {
    id,
    code: p.code ?? p.Code ?? `BC-${new Date().getFullYear()}-${String(id).slice(-3)}`,
    name: p.name ?? p.Name ?? '',
    client: p.client ?? p.ClientName ?? p.clientName ?? '',
    status: p.status ?? p.Status ?? 'Planning',
    budget: Number(p.budget ?? p.Budget ?? 0),
    progress: Number(p.progress ?? p.ProgressPercentage ?? p.progressPercentage ?? 0),
    burn: Number(p.burn ?? p.Burn ?? p.progress ?? p.ProgressPercentage ?? 0),
    location: p.location ?? p.Location ?? '',
    manager: p.manager ?? p.Manager ?? 'Unassigned',
    sector: p.sector ?? p.Sector ?? p.type ?? p.Type ?? 'Construction',
    startDate: coerceDate(p.startDate ?? p.StartDate ?? p.createdAt ?? p.CreatedAt, id),
    createdAt: coerceDate(p.createdAt ?? p.CreatedAt ?? p.startDate ?? p.StartDate, id),
    updatedAt: coerceDate(p.updatedAt ?? p.UpdatedAt ?? p.createdAt ?? p.CreatedAt, id),
  };
}
function normaliseEmployee(e) {
  const id = e.id ?? e.Id ?? newId();
  return {
    id,
    name: e.name ?? e.FullName ?? e.fullName ?? '',
    role: e.role ?? e.Position ?? e.position ?? '',
    project: e.project ?? e.Project?.Name ?? e.projectName ?? 'Unassigned',
    trade: e.trade ?? e.Skill ?? e.skill ?? e.role ?? e.Position ?? '',
    status: e.status ?? e.Status ?? 'Off Site',
    hours: Number(e.hours ?? e.Hours ?? 0),
    createdAt: coerceDate(e.createdAt ?? e.CreatedAt ?? e.date ?? e.Date, id),
    updatedAt: coerceDate(e.updatedAt ?? e.UpdatedAt ?? e.createdAt ?? e.CreatedAt, id),
  };
}
function normaliseEquipment(e) {
  const id = e.id ?? e.Id ?? newId();
  return {
    id,
    asset: e.asset ?? e.Asset ?? `EQ-${String(id).slice(-4)}`,
    name: e.name ?? e.Name ?? '',
    status: e.status ?? e.Status ?? 'Available',
    project: e.project ?? e.Project?.Name ?? 'Unassigned',
    utilization: Number(e.utilization ?? e.Utilization ?? 0),
    nextService: e.nextService ?? e.LastServiceDate ?? e.lastServiceDate ?? '',
    createdAt: coerceDate(e.createdAt ?? e.CreatedAt ?? e.date ?? e.Date, id),
    updatedAt: coerceDate(e.updatedAt ?? e.UpdatedAt ?? e.createdAt ?? e.CreatedAt, id),
  };
}
function normaliseMaterial(m) {
  const id = m.id ?? m.Id ?? newId();
  const stock = Number(m.stock ?? m.Quantity ?? m.quantity ?? 0);
  const reorder = Number(m.reorder ?? m.ReorderLevel ?? m.reorderLevel ?? 0);
  return {
    id,
    item: m.item ?? m.Name ?? m.name ?? '',
    site: m.site ?? m.Project?.Name ?? 'Main Store',
    stock,
    reorder,
    status: m.status ?? (stock <= reorder && reorder > 0 ? 'Low Stock' : 'Healthy'),
    used: Number(m.used ?? m.Used ?? m.consumed ?? m.Consumed ?? 0),
    createdAt: coerceDate(m.createdAt ?? m.CreatedAt ?? m.date ?? m.Date, id),
    updatedAt: coerceDate(m.updatedAt ?? m.UpdatedAt ?? m.createdAt ?? m.CreatedAt, id),
  };
}
function normaliseDocument(d) {
  const id = d.id ?? d.Id ?? newId();
  return {
    id,
    name: d.name ?? d.Name ?? '',
    type: d.type ?? d.DocumentType ?? d.documentType ?? 'Document',
    status: d.status ?? d.Status ?? 'Review',
    owner: d.owner ?? d.Owner ?? 'Admin',
    fileUrl: d.fileUrl ?? d.FileUrl ?? '',
    fileData: d.fileData ?? '',
    fileName: d.fileName ?? d.name ?? d.Name ?? '',
    fileSize: d.fileSize ?? 0,
    description: d.description ?? '',
    createdAt: coerceDate(d.createdAt ?? d.CreatedAt ?? d.date ?? d.Date, id),
    updatedAt: coerceDate(d.updatedAt ?? d.UpdatedAt ?? d.createdAt ?? d.CreatedAt, id),
  };
}
function normaliseFinanceRecord(f) {
  const id = f.id ?? f.Id ?? newId();
  return {
    id,
    ref: f.ref ?? f.Reference ?? f.reference ?? `FIN-${String(id).slice(-5)}`,
    type: f.type ?? f.Type ?? 'Payment Cert',
    project: f.project ?? f.Project?.Name ?? f.projectName ?? 'Unassigned',
    amount: Number(String(f.amount ?? f.Amount ?? 0).replace(/[^0-9.-]/g, '')),
    status: f.status ?? f.Status ?? 'Pending',
    date: coerceDate(f.date ?? f.Date ?? f.createdAt ?? f.CreatedAt, id),
    createdAt: coerceDate(f.createdAt ?? f.CreatedAt ?? f.date ?? f.Date, id),
    updatedAt: coerceDate(f.updatedAt ?? f.UpdatedAt ?? f.date ?? f.Date, id),
  };
}
function normaliseSiteReport(r) {
  const id = r.id ?? r.Id ?? newId();
  return {
    id,
    code: r.code ?? `SPR-${String(id).slice(-4)}`,
    project: r.project ?? 'Unassigned',
    weather: r.weather ?? 'Auto weather pending',
    workforce: r.workforce ?? 0,
    productive: r.productive ?? '0h',
    lost: r.lost ?? '0h',
    work: r.work ?? '',
    delays: r.delays ?? '',
    complete: Number(r.complete ?? 0),
    photos: r.photos || [],
    createdAt: coerceDate(r.createdAt ?? r.date, id),
    updatedAt: coerceDate(r.updatedAt ?? r.createdAt ?? r.date, id),
  };
}

export function DataProvider({ children }) {
  const local = loadLocal();
  const [projects, setProjects] = useState(local?.projects || []);
  const [employees, setEmployees] = useState(local?.employees || []);
  const [equipment, setEquipment] = useState(local?.equipment || []);
  const [materials, setMaterials] = useState(local?.materials || []);
  const [documents, setDocuments] = useState(local?.documents || []);
  const [financeRecords, setFinanceRecords] = useState(local?.financeRecords || []);
  const [alerts, setAlerts] = useState(local?.alerts || []);
  const [siteReports, setSiteReports] = useState(local?.siteReports || []);
  const [auditLogs, setAuditLogs] = useState(local?.auditLogs || []);
  const [approvalQueue, setApprovalQueue] = useState(local?.approvalQueue || []);
  const [apiStatus, setApiStatus] = useState('local');
  const [rolePermissions, setRolePermissions] = useState(() => normaliseRolePermissions(local?.rolePermissions));
  const [userAccounts, setUserAccounts] = useState(local?.userAccounts || []);

  const persistPayload = { projects, employees, equipment, materials, documents, financeRecords, alerts, siteReports, auditLogs, approvalQueue, rolePermissions, userAccounts };
  useEffect(() => saveLocal(persistPayload), [projects, employees, equipment, materials, documents, financeRecords, alerts, siteReports, auditLogs, approvalQueue, rolePermissions, userAccounts]);

  useEffect(() => {
    async function loadApi() {
      try {
        const [p, e, eq, m, d] = await Promise.allSettled([http.get('/Projects'), http.get('/Employees'), http.get('/Equipment'), http.get('/Materials'), http.get('/Documents')]);
        if (p.status === 'fulfilled' && Array.isArray(p.value.data) && p.value.data.length) setProjects(p.value.data.map(normaliseProject));
        if (e.status === 'fulfilled' && Array.isArray(e.value.data) && e.value.data.length) setEmployees(e.value.data.map(normaliseEmployee));
        if (eq.status === 'fulfilled' && Array.isArray(eq.value.data) && eq.value.data.length) setEquipment(eq.value.data.map(normaliseEquipment));
        if (m.status === 'fulfilled' && Array.isArray(m.value.data) && m.value.data.length) setMaterials(m.value.data.map(normaliseMaterial));
        if (d.status === 'fulfilled' && Array.isArray(d.value.data) && d.value.data.length) setDocuments(d.value.data.map(normaliseDocument));
        setApiStatus('connected');
      } catch { setApiStatus('local'); }
    }
    loadApi();
  }, []);

  async function apiSave(method, url, payload) {
    try { await http[method](url, payload); setApiStatus('connected'); } catch { setApiStatus('local'); }
  }

  function recordAudit(action, entity, details = {}) {
    const entry = createAuditEntry(action, entity, details);
    setAuditLogs((rows) => [entry, ...rows].slice(0, 500));
    return entry;
  }
  function pushAlert(event, payload = {}) {
    const alert = buildAlert(event, payload);
    setAlerts((rows) => [alert, ...rows]);
    return alert;
  }
  function createApproval(module, title, payload = {}) {
    const item = { id: newId(), module, title, status: 'Pending', requestedAt: new Date().toISOString(), payload };
    setApprovalQueue((rows) => [item, ...rows]);
    recordAudit('Submitted approval', module, { entityId: item.id, newValue: item });
    return item;
  }

  const actions = useMemo(() => ({
    apiStatus,
    recordAudit,
    createApproval,
    approveRequest: (id) => { setApprovalQueue((rows) => rows.map((r) => r.id === id ? { ...r, status: 'Approved', decidedAt: new Date().toISOString() } : r)); recordAudit('Approved', 'Approval', { entityId: id }); },
    rejectRequest: (id) => { setApprovalQueue((rows) => rows.map((r) => r.id === id ? { ...r, status: 'Rejected', decidedAt: new Date().toISOString() } : r)); recordAudit('Rejected', 'Approval', { entityId: id }); },

    addProject: (payload) => { const row = normaliseProject({ id: newId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), code: `BC-${new Date().getFullYear()}-${String(projects.length + 1).padStart(3, '0')}`, progress: 0, burn: 0, status: 'Planning', ...payload }); setProjects((rows) => [row, ...rows]); recordAudit('Created', 'Project', { entityId: row.id, newValue: row, message: `Created project ${row.name}` }); apiSave('post','/Projects',{ name: row.name, clientName: row.client, location: row.location, status: row.status, budget: row.budget, progressPercentage: row.progress }); return row; },
    updateProject: (id, payload) => { const old = projects.find((x) => x.id === id); const row = normaliseProject({ ...old, ...payload, updatedAt: new Date().toISOString() }); setProjects((rows) => rows.map((r) => r.id === id ? row : r)); if (old?.status !== row.status && row.status === 'Delayed') pushAlert('project-delayed', row); recordAudit('Updated', 'Project', { entityId: id, oldValue: old, newValue: row, message: `Updated project ${row.name}` }); apiSave('put',`/Projects/${id}`,{ id, name: row.name, clientName: row.client, location: row.location, status: row.status, budget: row.budget, progressPercentage: row.progress }); },
    deleteProject: (id) => { const old = projects.find((x) => x.id === id); setProjects((rows) => rows.filter((row) => row.id !== id)); recordAudit('Deleted', 'Project', { entityId: id, oldValue: old }); apiSave('delete',`/Projects/${id}`); },

    addEmployee: (payload) => { const row = normaliseEmployee({ id: newId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), status: 'Off Site', ...payload }); setEmployees((rows) => [row, ...rows]); recordAudit('Created', 'Employee', { entityId: row.id, newValue: row }); apiSave('post','/Employees',{ fullName: row.name, position: row.role, skill: row.trade }); return row; },
    updateEmployee: (id, payload) => { const old = employees.find((x) => x.id === id); const row = normaliseEmployee({ ...old, ...payload, updatedAt: new Date().toISOString() }); setEmployees((rows) => rows.map((r) => r.id === id ? row : r)); recordAudit('Updated', 'Employee', { entityId: id, oldValue: old, newValue: row }); apiSave('put',`/Employees/${id}`,{ id, fullName: row.name, position: row.role, skill: row.trade }); },
    deleteEmployee: (id) => { const old = employees.find((x) => x.id === id); setEmployees((rows) => rows.filter((row) => row.id !== id)); recordAudit('Deleted', 'Employee', { entityId: id, oldValue: old }); apiSave('delete',`/Employees/${id}`); },
    toggleEmployeeStatus: (id) => { setEmployees((rows) => rows.map((row) => row.id === id ? { ...row, status: row.status === 'On Site' ? 'Off Site' : 'On Site', updatedAt: new Date().toISOString() } : row)); recordAudit('Toggled attendance', 'Employee', { entityId: id }); },

    addEquipment: (payload) => { const row = normaliseEquipment({ id: newId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), asset: `EQ-${equipment.length + 1}`, status: 'Available', ...payload }); setEquipment((rows) => [row, ...rows]); recordAudit('Created', 'Equipment', { entityId: row.id, newValue: row }); apiSave('post','/Equipment',{ name: row.name, status: row.status, category: row.asset }); return row; },
    updateEquipment: (id, payload) => { const old = equipment.find((x) => x.id === id); const row = normaliseEquipment({ ...old, ...payload, updatedAt: new Date().toISOString() }); setEquipment((rows) => rows.map((r) => r.id === id ? row : r)); if (old?.status !== row.status && ['Breakdown','Maintenance','In Use'].includes(row.status)) pushAlert('equipment-status', row); recordAudit('Updated', 'Equipment', { entityId: id, oldValue: old, newValue: row }); apiSave('put',`/Equipment/${id}`,{ id, name: row.name, status: row.status, category: row.asset }); },
    deleteEquipment: (id) => { const old = equipment.find((x) => x.id === id); setEquipment((rows) => rows.filter((row) => row.id !== id)); recordAudit('Deleted', 'Equipment', { entityId: id, oldValue: old }); apiSave('delete',`/Equipment/${id}`); },

    addMaterial: (payload) => { const row = normaliseMaterial({ id: newId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), ...payload }); setMaterials((rows) => [row, ...rows]); if (row.status === 'Low Stock' || (row.reorder > 0 && row.stock <= row.reorder)) pushAlert('material-low-stock', row); recordAudit('Created', 'Material', { entityId: row.id, newValue: row }); return row; },
    updateMaterial: (id, payload) => { const old = materials.find((x) => x.id === id); const row = normaliseMaterial({ ...old, ...payload, updatedAt: new Date().toISOString() }); setMaterials((rows) => rows.map((r) => r.id === id ? row : r)); if (row.status === 'Low Stock' || (row.reorder > 0 && row.stock <= row.reorder)) pushAlert('material-low-stock', row); recordAudit('Updated', 'Material', { entityId: id, oldValue: old, newValue: row }); },
    deleteMaterial: (id) => { const old = materials.find((x) => x.id === id); setMaterials((rows) => rows.filter((row) => row.id !== id)); recordAudit('Deleted', 'Material', { entityId: id, oldValue: old }); },

    addDocument: (payload) => { const row = normaliseDocument({ id: newId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), status: 'Review', owner: 'Admin', ...payload }); setDocuments((rows) => [row, ...rows]); pushAlert('document-uploaded', row); recordAudit('Uploaded', 'Document', { entityId: row.id, newValue: row }); return row; },
    updateDocument: (id, payload) => { const old = documents.find((x) => x.id === id); const row = normaliseDocument({ ...old, ...payload, updatedAt: new Date().toISOString() }); setDocuments((rows) => rows.map((r) => r.id === id ? row : r)); pushAlert('document-updated', row); recordAudit('Updated', 'Document', { entityId: id, oldValue: old, newValue: row }); },
    deleteDocument: (id) => { const old = documents.find((x) => x.id === id); setDocuments((rows) => rows.filter((row) => row.id !== id)); recordAudit('Deleted', 'Document', { entityId: id, oldValue: old }); },

    addFinanceRecord: (payload) => { const row = normaliseFinanceRecord({ id: newId(), date: new Date().toISOString(), ...payload }); setFinanceRecords((rows) => [row, ...rows]); if (String(row.status).toLowerCase() === 'paid') pushAlert('finance-paid', row); recordAudit('Created', 'Finance', { entityId: row.id, newValue: row }); return row; },
    updateFinanceRecord: (id, payload) => { const old = financeRecords.find((x) => x.id === id); const row = normaliseFinanceRecord({ ...old, ...payload, updatedAt: new Date().toISOString() }); setFinanceRecords((rows) => rows.map((r) => r.id === id ? row : r)); if (old?.status !== row.status && String(row.status).toLowerCase() === 'paid') pushAlert('finance-paid', row); recordAudit('Updated', 'Finance', { entityId: id, oldValue: old, newValue: row }); },
    deleteFinanceRecord: (id) => { const old = financeRecords.find((x) => x.id === id); setFinanceRecords((rows) => rows.filter((row) => row.id !== id)); recordAudit('Deleted', 'Finance', { entityId: id, oldValue: old }); },

    addAlert: (payload) => { const alert = { id: newId(), time: 'now', date: new Date().toISOString(), createdAt: new Date().toISOString(), read: false, ...payload }; setAlerts((rows) => [alert, ...rows]); recordAudit('Created', 'Alert', { entityId: alert.id, newValue: alert }); return alert; },
    dismissAlert: (id) => { setAlerts((rows) => rows.filter((row) => row.id !== id)); recordAudit('Dismissed', 'Alert', { entityId: id }); },
    updateAlert: (id, payload) => { setAlerts((rows) => rows.map((row) => row.id === id ? { ...row, ...payload, updatedAt: new Date().toISOString() } : row)); recordAudit('Updated', 'Alert', { entityId: id }); },

    updateRolePermission: (role, payload) => { setRolePermissions((rows) => rows.map((row) => row.role === role ? { ...row, ...payload } : row)); recordAudit('Updated permissions', 'Role', { entityId: role, newValue: payload }); },
    createUserAccount: (payload) => { const account = { id: newId(), name: payload.name, email: payload.email, role: payload.role || 'Viewer', password: payload.password || 'password123', status: 'Active', createdAt: new Date().toISOString() }; setUserAccounts((rows) => [account, ...rows]); setRolePermissions((rows) => rows.map((r) => r.role === account.role ? { ...r, users: [...new Set([...(r.users || []), account.name])] } : r)); recordAudit('Created', 'User', { entityId: account.id, newValue: { ...account, password: '***' } }); return account; },
    updateUserAccount: (id, payload) => { const old = userAccounts.find((x) => x.id === id); setUserAccounts((rows) => rows.map((row) => row.id === id ? { ...row, ...payload, updatedAt: new Date().toISOString() } : row)); recordAudit('Updated', 'User', { entityId: id, oldValue: old, newValue: payload }); },
    deleteUserAccount: (id) => { const old = userAccounts.find((x) => x.id === id); setUserAccounts((rows) => rows.filter((row) => row.id !== id)); recordAudit('Deleted', 'User', { entityId: id, oldValue: old }); },

    addSiteReport: (payload) => { const row = normaliseSiteReport({ id: newId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), ...payload }); setSiteReports((rows) => [row, ...rows]); pushAlert('site-report', row); recordAudit('Created', 'SiteReport', { entityId: row.id, newValue: row }); return row; },
    updateSiteReport: (id, payload) => { const old = siteReports.find((x) => x.id === id); const row = normaliseSiteReport({ ...old, ...payload, updatedAt: new Date().toISOString() }); setSiteReports((rows) => rows.map((r) => r.id === id ? row : r)); recordAudit('Updated', 'SiteReport', { entityId: id, oldValue: old, newValue: row }); },
    deleteSiteReport: (id) => { const old = siteReports.find((x) => x.id === id); setSiteReports((rows) => rows.filter((r) => r.id !== id)); recordAudit('Deleted', 'SiteReport', { entityId: id, oldValue: old }); },
    addSitePhoto: (id, photo) => { setSiteReports((rows) => rows.map((r) => r.id === id ? { ...r, photos: [...(r.photos || []), photo], updatedAt: new Date().toISOString() } : r)); recordAudit('Uploaded photo', 'SiteReport', { entityId: id }); },
    deleteSitePhoto: (id, index) => { setSiteReports((rows) => rows.map((r) => r.id === id ? { ...r, photos: (r.photos || []).filter((_, i) => i !== index), updatedAt: new Date().toISOString() } : r)); recordAudit('Deleted photo', 'SiteReport', { entityId: id, message: `Deleted photo ${index + 1}` }); },
  }), [apiStatus, projects, employees, equipment, materials, documents, financeRecords, alerts, siteReports, rolePermissions, userAccounts]);

  const dashboardKpis = useMemo(() => calculateDashboardKpis({ projects, employees, equipment, materials, financeRecords, alerts }), [projects, employees, equipment, materials, financeRecords, alerts]);
  const dashboardCharts = useMemo(() => calculateDashboardCharts({ projects, employees, equipment, materials, financeRecords, alerts, siteReports }), [projects, employees, equipment, materials, financeRecords, alerts, siteReports]);
  const safetyKpis = useMemo(() => calculateHealthSafetyKpis(alerts), [alerts]);
  const summary = useMemo(() => executiveSummary({ projects, employees, equipment, materials, financeRecords, alerts }), [projects, employees, equipment, materials, financeRecords, alerts]);
  const globalSearchIndex = useMemo(() => buildSearchIndex({ projects, employees, equipment, materials, documents, financeRecords, alerts }), [projects, employees, equipment, materials, documents, financeRecords, alerts]);
  const runGlobalSearch = (query) => search(globalSearchIndex, query);

  return <DataContext.Provider value={{ projects, employees, equipment, materials, documents, financeRecords, alerts, siteReports, auditLogs, approvalQueue, rolePermissions, userAccounts, dashboardKpis, dashboardCharts, safetyKpis, executiveSummary: summary, workflowTemplates, globalSearchIndex, runGlobalSearch, ...actions }}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
