import React from "react";
import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Download, Pencil, Trash2 } from 'lucide-react';
import ActionModal from '../components/ActionModal.jsx';
import { useData } from '../context/DataContext.jsx';
import { downloadCsv, downloadPdf } from '../utils/exportUtils.js';

const fields = [
  { name: 'title', label: 'Record title' },
  { name: 'type', label: 'Safety record type', type: 'select', options: ['Incident', 'LTI - Lost Time Injury', 'Near Miss', 'Toolbox Talk', 'PPE Inspection', 'Safety Audit'] },
  { name: 'level', label: 'Alert level', type: 'select', options: ['info', 'warning', 'danger', 'success'] },
  { name: 'status', label: 'Status', type: 'select', options: ['Open', 'In Progress', 'Closed'] },
  { name: 'incidentDate', label: 'Record date', type: 'date' },
  { name: 'ppeResult', label: 'PPE result', type: 'select', options: ['Not Applicable', 'Passed', 'Failed'] },
  { name: 'text', label: 'Description', type: 'textarea' },
];

function rowDate(row) {
  return new Date(row.incidentDate || row.date || row.createdAt || row.id || Date.now());
}

function isThisMonth(row) {
  const date = rowDate(row);
  const now = new Date();
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
}

function isLti(row) {
  return `${row.type || ''} ${row.title || ''} ${row.text || ''}`.toLowerCase().includes('lti') ||
    `${row.type || ''} ${row.title || ''} ${row.text || ''}`.toLowerCase().includes('lost time');
}

export default function Safety() {
  const { managementMode } = useOutletContext();
  const { alerts, addAlert, dismissAlert, updateAlert } = useData();
  const [modal, setModal] = useState(null);
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('All severity');
  const [type, setType] = useState('All types');

  const rows = useMemo(() => alerts.filter((a) => {
    const text = `${a.title || ''} ${a.text || ''} ${a.type || ''} ${a.status || ''}`.toLowerCase();
    const matchesSearch = text.includes(q.toLowerCase());
    const matchesLevel = level === 'All severity' || a.level === level;
    const matchesType = type === 'All types' || (a.type || 'Incident') === type;
    return matchesSearch && matchesLevel && matchesType;
  }), [alerts, q, level, type]);

  const safetyKpis = useMemo(() => {
    const openIncidents = alerts.filter((a) => {
      const recordType = String(a.type || 'Incident').toLowerCase();
      const status = String(a.status || 'Open').toLowerCase();
      return (recordType.includes('incident') || recordType.includes('lti') || recordType.includes('near')) && status !== 'closed';
    }).length;

    const ltiRecords = alerts.filter(isLti).sort((a, b) => rowDate(b) - rowDate(a));
    const daysWithoutLti = ltiRecords.length
      ? Math.max(0, Math.floor((new Date() - rowDate(ltiRecords[0])) / 86400000))
      : 0;

    const toolboxTalks = alerts.filter((a) => String(a.type || '').toLowerCase().includes('toolbox') && isThisMonth(a)).length;
    const ppeInspections = alerts.filter((a) => String(a.type || '').toLowerCase().includes('ppe'));
    const passedPpe = ppeInspections.filter((a) => String(a.ppeResult || '').toLowerCase() === 'passed').length;
    const ppeCompliance = ppeInspections.length ? Math.round((passedPpe / ppeInspections.length) * 100) : 0;

    return { openIncidents, daysWithoutLti, toolboxTalks, ppeCompliance, ppeInspections: ppeInspections.length };
  }, [alerts]);

  function saveRecord(form) {
    const payload = {
      ...form,
      type: form.type || 'Incident',
      status: form.status || 'Open',
      incidentDate: form.incidentDate || new Date().toISOString().slice(0, 10),
      ppeResult: form.ppeResult || 'Not Applicable',
      level: form.level || 'warning',
    };

    if (modal?.type === 'edit') {
      updateAlert(modal.row.id, payload);
    } else {
      addAlert(payload);
    }
    setModal(null);
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <h1>Health & Safety</h1>
          <p>Incident reporting, compliance, toolbox talks, PPE tracking and monthly safety performance.</p>
        </div>
        <div className="page-actions">
          <button className="secondary-btn" onClick={() => downloadPdf('Safety Report', rows, {
            subtitle: 'Health and safety register with incident, toolbox talk and PPE compliance data.',
            summary: [
              ['Days without LTI', safetyKpis.daysWithoutLti],
              ['Open incidents', safetyKpis.openIncidents],
              ['Toolbox talks this month', safetyKpis.toolboxTalks],
              ['PPE compliance', `${safetyKpis.ppeCompliance}%`],
            ],
          })}><Download size={16} /> Export PDF</button>
          <button className="secondary-btn" onClick={() => downloadCsv('safety-register.xls', rows)}>Excel</button>
          {managementMode && <button className="primary-btn danger-bg" onClick={() => setModal({ type: 'new' })}>+ Record Safety Data</button>}
        </div>
      </div>

      <div className="kpi-grid">
        <div className="mini-panel"><p>Days without LTI</p><h2>{safetyKpis.daysWithoutLti}</h2><small>From latest LTI record date</small></div>
        <div className="mini-panel"><p>Open Incidents</p><h2>{safetyKpis.openIncidents}</h2><small>Incident, near miss or LTI not closed</small></div>
        <div className="mini-panel"><p>Toolbox Talks</p><h2>{safetyKpis.toolboxTalks}</h2><small>Recorded in the current month</small></div>
        <div className="mini-panel"><p>PPE Compliance</p><h2>{safetyKpis.ppeCompliance}%</h2><small>{safetyKpis.ppeInspections} PPE inspection(s)</small></div>
      </div>

      <div className="panel alerts-panel">
        <div className="toolbar">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search safety records..." />
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option>All severity</option><option>info</option><option>warning</option><option>danger</option><option>success</option>
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option>All types</option><option>Incident</option><option>LTI - Lost Time Injury</option><option>Near Miss</option><option>Toolbox Talk</option><option>PPE Inspection</option><option>Safety Audit</option>
          </select>
        </div>
        <h3>Safety Register</h3>
        {rows.length === 0 && <div className="empty-state">No safety records found. Use management mode to record incidents, toolbox talks or PPE inspections.</div>}
        {rows.map((a) => (
          <div className={`alert-item ${a.level}`} key={a.id}>
            <div>
              <strong>{a.title}</strong>
              <p>{a.text}</p>
              <small>{a.type || 'Incident'} · {a.status || 'Open'} · {rowDate(a).toLocaleDateString()} · {a.level?.toUpperCase()}</small>
              {String(a.type || '').toLowerCase().includes('ppe') && <small> · PPE: {a.ppeResult || 'Not Applicable'}</small>}
            </div>
            {managementMode && <div className="row-actions inline">
              <button onClick={() => setModal({ type: 'edit', row: a })}><Pencil size={15} /> Edit</button>
              <button className="danger" onClick={() => dismissAlert(a.id)}><Trash2 size={15} /> Delete</button>
            </div>}
          </div>
        ))}
      </div>

      {modal && <ActionModal title={modal.type === 'new' ? 'Record safety data' : 'Edit safety data'} fields={fields} initial={modal.row || { type: 'Incident', level: 'warning', status: 'Open', incidentDate: new Date().toISOString().slice(0, 10), ppeResult: 'Not Applicable' }} onClose={() => setModal(null)} onSave={saveRecord} />}
    </div>
  );
}
