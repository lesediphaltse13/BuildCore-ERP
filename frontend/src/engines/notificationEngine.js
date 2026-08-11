export function buildAlert(event, payload = {}) {
  const now = new Date().toISOString();
  const base = { id: Date.now() + Math.floor(Math.random() * 1000), time: 'now', date: now, createdAt: now, read: false };
  switch (event) {
    case 'equipment-status':
      return { ...base, level: payload.status === 'Breakdown' ? 'danger' : 'warning', title: `Equipment ${payload.status}`, text: `${payload.name || 'Equipment'} changed to ${payload.status}.` };
    case 'safety-created':
      return { ...base, level: payload.severity === 'Critical' || payload.level === 'danger' ? 'danger' : 'warning', title: payload.title || 'Safety record captured', text: payload.text || 'New Health & Safety record requires attention.' };
    case 'material-low-stock':
      return { ...base, level: 'warning', title: 'Low stock warning', text: `${payload.item || 'Material'} is at or below reorder level.` };
    case 'document-uploaded':
      return { ...base, level: 'info', title: 'Document uploaded', text: `${payload.name || 'Document'} was uploaded.` };
    case 'document-updated':
      return { ...base, level: 'success', title: 'Document updated', text: `${payload.name || 'Document'} was updated.` };
    case 'site-report':
      return { ...base, level: payload.lost && payload.lost !== '0h' ? 'warning' : 'info', title: 'Site report captured', text: `${payload.project || 'Site'} report was recorded.` };
    case 'finance-paid':
      return { ...base, level: 'success', title: 'Payment recorded', text: `${payload.ref || 'Finance record'} was recorded as paid.` };
    case 'project-delayed':
      return { ...base, level: 'danger', title: 'Project delayed', text: `${payload.name || 'Project'} has been marked delayed.` };
    default:
      return { ...base, level: payload.level || 'info', title: payload.title || 'System update', text: payload.text || 'New system event recorded.' };
  }
}

export function alertCounts(alerts = []) {
  return ['danger', 'warning', 'info', 'success'].reduce((acc, level) => {
    acc[level] = alerts.filter((a) => a.level === level).length;
    return acc;
  }, {});
}
