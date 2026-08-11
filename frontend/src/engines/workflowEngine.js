export const workflowTemplates = {
  project: ['Planning', 'Approved', 'Active', 'Delayed', 'Completed', 'Closed'],
  safety: ['Reported', 'Investigation', 'Corrective Action', 'Verification', 'Closed'],
  equipment: ['Requested', 'Assigned', 'In Use', 'Returned', 'Inspected'],
  document: ['Uploaded', 'Review', 'Approved', 'Archived'],
  finance: ['Draft', 'Submitted', 'Approved', 'Paid'],
};

export function nextWorkflowStep(type, current) {
  const flow = workflowTemplates[type] || [];
  const index = flow.indexOf(current);
  return index >= 0 && index < flow.length - 1 ? flow[index + 1] : current;
}

export function workflowProgress(type, current) {
  const flow = workflowTemplates[type] || [];
  const index = flow.indexOf(current);
  if (!flow.length || index < 0) return 0;
  return Math.round(((index + 1) / flow.length) * 100);
}
