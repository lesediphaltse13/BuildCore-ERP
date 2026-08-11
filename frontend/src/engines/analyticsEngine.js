const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAY_MS = 24 * 60 * 60 * 1000;


export function normalizeDate(dateValue = new Date()) {
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export function dayKey(dateValue = new Date()) {
  const date = normalizeDate(dateValue);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function dayLabel(dateValue = new Date()) {
  const date = normalizeDate(dateValue);
  return date.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short' });
}

export function rollingDays(count = 31, anchor = new Date()) {
  const base = normalizeDate(anchor);
  const days = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
    days.push({ key: dayKey(date), name: dayLabel(date), date });
  }
  return days;
}

export function daysInMonth(anchor = new Date()) {
  const base = normalizeDate(anchor);
  const total = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  return Array.from({ length: total }, (_, index) => {
    const date = new Date(base.getFullYear(), base.getMonth(), index + 1);
    return { key: dayKey(date), name: dayLabel(date), date, day: index + 1 };
  });
}

export function currentPeriodLabels(anchor = new Date()) {
  const date = normalizeDate(anchor);
  const month = date.toLocaleString('en-ZA', { month: 'long' });
  const shortMonth = date.toLocaleString('en-ZA', { month: 'short' });
  const year = date.getFullYear();
  const quarter = `Q${Math.floor(date.getMonth() / 3) + 1}`;
  return {
    day: date.toLocaleDateString('en-ZA', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }),
    month,
    shortMonth,
    year,
    quarter,
    monthYear: `${month} ${year}`,
    shortMonthYear: `${shortMonth} ${String(year).slice(-2)}`,
  };
}

export function monthKey(dateValue = new Date()) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return monthKey(new Date());
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function monthLabel(dateValue = new Date()) {
  const date = new Date(dateValue);
  return `${MONTHS[date.getMonth()]} ${String(date.getFullYear()).slice(-2)}`;
}

export function rollingMonths(count = 12, anchor = new Date()) {
  const months = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(anchor.getFullYear(), anchor.getMonth() - i, 1);
    months.push({ key: monthKey(date), name: monthLabel(date), date });
  }
  return months;
}

export function asMoney(value = 0) {
  const number = Number(value || 0);
  if (number >= 1_000_000_000) return `R${(number / 1_000_000_000).toFixed(2)}B`;
  if (number >= 1_000_000) return `R${(number / 1_000_000).toFixed(1)}M`;
  return `R${Math.round(number).toLocaleString('en-ZA')}`;
}

function sum(rows, selector) {
  return rows.reduce((total, row) => total + Number(selector(row) || 0), 0);
}

function getDate(row) {
  return row?.incidentDate || row?.date || row?.createdAt || row?.updatedAt || row?.startDate || new Date().toISOString();
}

export function isLti(row) {
  const text = `${row?.type || ''} ${row?.category || ''} ${row?.title || ''} ${row?.text || ''} ${row?.severity || ''}`.toLowerCase();
  return text.includes('lti') || text.includes('lost time injury') || text.includes('lost-time');
}

export function safetyType(row) {
  return `${row?.type || ''} ${row?.category || ''} ${row?.title || ''}`.toLowerCase();
}

export function calculateHealthSafetyKpis(records = []) {
  const now = new Date();
  const openIncidents = records.filter((r) => {
    const type = safetyType(r);
    const status = String(r.status || 'Open').toLowerCase();
    return (type.includes('incident') || r.level === 'danger' || r.severity === 'High' || r.severity === 'Critical') && status !== 'closed';
  }).length;
  const toolboxTalks = records.filter((r) => {
    const d = new Date(getDate(r));
    return safetyType(r).includes('toolbox') && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
  const ppeRecords = records.filter((r) => safetyType(r).includes('ppe'));
  const ppePassed = ppeRecords.filter((r) => ['passed','pass','compliant','success'].includes(String(r.result || r.status || r.level || '').toLowerCase())).length;
  const ppeCompliance = ppeRecords.length ? Math.round((ppePassed / ppeRecords.length) * 100) : 0;
  const ltiRecords = records.filter(isLti).sort((a, b) => new Date(getDate(b)) - new Date(getDate(a)));
  const daysWithoutLti = ltiRecords.length ? Math.max(0, Math.floor((now - new Date(getDate(ltiRecords[0]))) / 86400000)) : 0;
  return { daysWithoutLti, openIncidents, toolboxTalks, ppeCompliance };
}

export function calculateDashboardKpis({ projects = [], employees = [], equipment = [], materials = [], financeRecords = [], alerts = [] }) {
  const activeProjects = projects.filter((p) => String(p.status || '').toLowerCase() === 'active').length;
  const totalBudget = sum(projects, (p) => p.budget);
  const earnedRevenue = sum(financeRecords.filter((f) => ['paid','approved','received'].includes(String(f.status || '').toLowerCase())), (f) => f.amount);
  const budgetBurnValue = sum(projects, (p) => Number(p.budget || 0) * Number(p.burn || p.progress || 0) / 100);
  const budgetUtilisation = totalBudget ? Math.round((budgetBurnValue / totalBudget) * 100) : 0;
  const onSite = employees.filter((e) => String(e.status || '').toLowerCase() === 'on site').length;
  const totalEquipment = equipment.length;
  const availableEquipment = totalEquipment ? Math.round((equipment.filter((e) => !['breakdown','maintenance'].includes(String(e.status || '').toLowerCase())).length / totalEquipment) * 100) : 0;
  const lowStock = materials.filter((m) => String(m.status || '').toLowerCase() === 'low stock' || Number(m.stock || 0) <= Number(m.reorder || 0)).length;
  const safety = calculateHealthSafetyKpis(alerts);
  const danger = alerts.filter((a) => a.level === 'danger' || a.level === 'critical').length;
  const warning = alerts.filter((a) => a.level === 'warning').length;

  return [
    { id: 'activeProjects', title: 'Active Projects', value: String(activeProjects), trend: projects.length ? `${activeProjects} active of ${projects.length} project(s)` : 'No projects recorded', source: 'Projects page' },
    { id: 'ytdRevenue', title: 'YTD Revenue', value: asMoney(earnedRevenue || totalBudget), trend: earnedRevenue ? 'Calculated from paid/approved finance records' : 'Falls back to project budget until payments exist', source: 'Finance page' },
    { id: 'workforceOnSite', title: 'Workforce On-Site', value: String(onSite), trend: employees.length ? `${onSite} on-site of ${employees.length} worker(s)` : 'No workers recorded', source: 'Workforce page' },
    { id: 'daysWithoutLti', title: 'Days W/O LTI', value: String(safety.daysWithoutLti), trend: safety.daysWithoutLti ? `Last LTI recorded ${safety.daysWithoutLti} day(s) ago` : 'No LTI recorded yet', source: 'Health & Safety page' },
    { id: 'budgetUtilisation', title: 'Budget Utilisation', value: `${budgetUtilisation}%`, trend: totalBudget ? `${asMoney(budgetBurnValue)} used of ${asMoney(totalBudget)}` : 'No budgets recorded', source: 'Projects / Finance pages' },
    { id: 'equipmentAvailability', title: 'Equipment Availability', value: `${availableEquipment}%`, trend: totalEquipment ? `${totalEquipment} asset(s) recorded` : 'No equipment recorded', source: 'Equipment page' },
    { id: 'lowStockItems', title: 'Low Stock Items', value: String(lowStock), trend: materials.length ? `${lowStock} low-stock of ${materials.length} material(s)` : 'No materials recorded', source: 'Materials page' },
    { id: 'safetyAlerts', title: 'Safety Alerts', value: String(alerts.length), trend: alerts.length ? `${danger} danger · ${warning} warning` : 'No alerts active', source: 'Alerts / Safety page' },
  ];
}

export function calculateDashboardCharts({ projects = [], employees = [], equipment = [], materials = [], financeRecords = [], alerts = [], siteReports = [] }, monthCount = 12) {
  const now = new Date();
  const periods = currentPeriodLabels(now);
  const days = daysInMonth(now);
  const months = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), index, 1);
    return { key: monthKey(date), name: monthLabel(date), date };
  });
  const daily = days.map((day) => {
    const dayProjects = projects.filter((p) => dayKey(p.createdAt || p.startDate || p.updatedAt) === day.key);
    const dayFinance = financeRecords.filter((f) => dayKey(f.date || f.createdAt || f.updatedAt) === day.key);
    const dayAlerts = alerts.filter((a) => dayKey(a.incidentDate || a.date || a.createdAt || a.updatedAt) === day.key);
    const daySiteReports = siteReports.filter((r) => dayKey(r.reportDate || r.createdAt || r.updatedAt) === day.key);
    const revenue = sum(dayFinance.filter((f) => ['paid','approved','received'].includes(String(f.status || '').toLowerCase())), (f) => f.amount);
    const progressRows = projects.filter((p) => dayKey(p.updatedAt || p.createdAt || p.startDate) === day.key);
    const progress = progressRows.length ? Math.round(sum(progressRows, (p) => p.progress) / progressRows.length) : 0;
    return {
      key: day.key,
      name: day.name,
      day: day.day,
      revenue: Math.round((revenue / 1_000_000) * 100) / 100,
      projects: dayProjects.length,
      siteReports: daySiteReports.length,
      progress,
      incidents: dayAlerts.filter((a) => a.level === 'danger' || a.level === 'critical' || safetyType(a).includes('incident') || isLti(a)).length,
      nearMiss: dayAlerts.filter((a) => a.level === 'warning' || safetyType(a).includes('near')).length,
      toolboxTalks: dayAlerts.filter((a) => safetyType(a).includes('toolbox')).length,
      ppeInspections: dayAlerts.filter((a) => safetyType(a).includes('ppe')).length,
    };
  });
  const monthly = months.map((month) => {
    const monthProjects = projects.filter((p) => monthKey(p.createdAt || p.startDate) === month.key);
    const monthFinance = financeRecords.filter((f) => monthKey(f.date || f.createdAt) === month.key);
    const monthAlerts = alerts.filter((a) => monthKey(a.date || a.createdAt || a.updatedAt) === month.key);
    const revenue = sum(monthFinance.filter((f) => ['paid','approved','received'].includes(String(f.status || '').toLowerCase())), (f) => f.amount);
    const target = sum(monthProjects, (p) => p.budget);
    const spend = sum(projects.filter((p) => monthKey(p.updatedAt || p.createdAt || p.startDate) === month.key), (p) => Number(p.budget || 0) * Number(p.burn || p.progress || 0) / 100);
    const progressRows = projects.filter((p) => monthKey(p.updatedAt || p.createdAt || p.startDate) === month.key);
    const progress = progressRows.length ? Math.round(sum(progressRows, (p) => p.progress) / progressRows.length) : 0;
    return {
      key: month.key,
      name: month.name,
      revenue: Math.round((revenue / 1_000_000) * 100) / 100,
      target: Math.round((target / 1_000_000) * 100) / 100,
      spend: Math.round((spend / 1_000_000) * 100) / 100,
      progress,
      incidents: monthAlerts.filter((a) => a.level === 'danger' || a.level === 'critical' || safetyType(a).includes('incident') || isLti(a)).length,
      nearMiss: monthAlerts.filter((a) => a.level === 'warning' || safetyType(a).includes('near')).length,
      toolboxTalks: monthAlerts.filter((a) => safetyType(a).includes('toolbox')).length,
      ppeInspections: monthAlerts.filter((a) => safetyType(a).includes('ppe')).length,
    };
  });
  const projectMix = Object.entries(projects.reduce((acc, p) => {
    const key = p.sector || p.type || p.status || 'Construction';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {})).map(([name, value]) => ({ name, value }));
  const workforceByTrade = Object.entries(employees.reduce((acc, e) => {
    const key = e.trade || e.role || 'Unassigned';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {})).map(([trade, count]) => ({ trade, count }));
  const equipmentByStatus = Object.entries(equipment.reduce((acc, e) => {
    const key = e.status || 'Unknown';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {})).map(([status, count]) => ({ status, count }));
  const materialByStatus = Object.entries(materials.reduce((acc, m) => {
    const key = m.status || 'Healthy';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {})).map(([status, count]) => ({ status, count }));
  return { currentDay: periods.day, currentMonth: periods.shortMonthYear, currentMonthYear: periods.monthYear, currentYear: periods.year, currentQuarter: periods.quarter, daily, monthly, projectMix, workforceByTrade, equipmentByStatus, materialByStatus };
}

export function executiveSummary({ projects = [], employees = [], equipment = [], materials = [], alerts = [], financeRecords = [] }) {
  const kpis = calculateDashboardKpis({ projects, employees, equipment, materials, alerts, financeRecords });
  const find = (id) => kpis.find((k) => k.id === id)?.value || '0';
  const delayed = projects.filter((p) => String(p.status || '').toLowerCase() === 'delayed').length;
  return `There are ${find('activeProjects')} active project(s), ${delayed} delayed project(s), ${find('workforceOnSite')} worker(s) currently on site, equipment availability is ${find('equipmentAvailability')}, and the safety register shows ${find('safetyAlerts')} active alert(s). Budget utilisation is currently ${find('budgetUtilisation')}.`;
}
