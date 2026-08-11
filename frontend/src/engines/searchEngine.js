export function buildSearchIndex({ projects = [], employees = [], equipment = [], materials = [], documents = [], financeRecords = [], alerts = [] }) {
  return [
    ...projects.map((p) => ({ type: 'Project', label: p.name, meta: `${p.client || ''} · ${p.status || ''}`, path: '/projects', tokens: `${p.name} ${p.client} ${p.status} ${p.location} ${p.manager}` })),
    ...employees.map((e) => ({ type: 'Worker', label: e.name, meta: `${e.role || ''} · ${e.status || ''}`, path: '/workforce', tokens: `${e.name} ${e.role} ${e.project} ${e.trade} ${e.status}` })),
    ...equipment.map((e) => ({ type: 'Equipment', label: e.name, meta: `${e.asset || ''} · ${e.status || ''}`, path: '/equipment', tokens: `${e.name} ${e.asset} ${e.status} ${e.project}` })),
    ...materials.map((m) => ({ type: 'Material', label: m.item, meta: `${m.site || ''} · ${m.status || ''}`, path: '/materials', tokens: `${m.item} ${m.site} ${m.status}` })),
    ...documents.map((d) => ({ type: 'Document', label: d.name, meta: `${d.type || ''} · ${d.status || ''}`, path: '/documents', tokens: `${d.name} ${d.type} ${d.status} ${d.owner}` })),
    ...financeRecords.map((f) => ({ type: 'Finance', label: f.ref, meta: `${f.project || ''} · ${f.status || ''}`, path: '/finance', tokens: `${f.ref} ${f.type} ${f.project} ${f.status}` })),
    ...alerts.map((a) => ({ type: 'Alert', label: a.title, meta: `${a.level || ''} · ${a.time || ''}`, path: '/safety', tokens: `${a.title} ${a.text} ${a.level}` })),
  ].filter((item) => item.label);
}

export function search(index = [], query = '') {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return index.filter((item) => `${item.label} ${item.meta} ${item.tokens}`.toLowerCase().includes(q)).slice(0, 12);
}
