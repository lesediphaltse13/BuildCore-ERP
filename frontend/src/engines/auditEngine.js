export function createAuditEntry(action, entity, details = {}) {
  return {
    id: Date.now() + Math.floor(Math.random() * 1000),
    action,
    entity,
    entityId: details.entityId || details.id || null,
    actor: details.actor || 'Current User',
    role: details.role || 'Super Admin',
    module: details.module || entity,
    timestamp: new Date().toISOString(),
    device: navigator.userAgent,
    oldValue: details.oldValue || null,
    newValue: details.newValue || null,
    message: details.message || `${action} ${entity}`,
  };
}

export function timelineForEntity(auditLogs = [], entity, entityId) {
  return auditLogs
    .filter((log) => log.entity === entity && String(log.entityId) === String(entityId))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}
