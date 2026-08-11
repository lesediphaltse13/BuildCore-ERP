import React from "react";
import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Download, Eye, Pencil, Trash2, FileText, Upload, CheckCircle2, Clock, AlertTriangle, FolderOpen } from 'lucide-react';
import ActionModal from '../components/ActionModal.jsx';
import Modal from '../components/Modal.jsx';
import { useData } from '../context/DataContext.jsx';
import { downloadPdf } from '../utils/exportUtils.js';

const fields = [
  { name: 'name', label: 'Document name', full: true },
  { name: 'type', label: 'Type', type: 'select', options: ['Drawing', 'Contract', 'BOQ', 'RFI', 'Safety', 'Site Instruction', 'Method Statement', 'Report', 'Compliance'] },
  { name: 'status', label: 'Status', type: 'select', options: ['Approved', 'Review', 'Pending', 'Missing Signoff', 'Draft'] },
  { name: 'owner', label: 'Owner / Department' },
  { name: 'project', label: 'Linked project' },
  { name: 'version', label: 'Version' },
  { name: 'description', label: 'Description / notes', type: 'textarea', full: true },
  { name: 'file', label: 'Upload PDF / document', type: 'file', accept: '.pdf,.doc,.docx,.xls,.xlsx,.csv,image/*' },
];

function fmtSize(bytes) { return bytes ? `${(bytes / 1024 / 1024).toFixed(2)} MB` : 'System generated'; }
function statusIcon(status) {
  if (status === 'Approved') return <CheckCircle2 size={18} />;
  if (status === 'Pending' || status === 'Review') return <Clock size={18} />;
  if (status?.includes('Missing')) return <AlertTriangle size={18} />;
  return <FileText size={18} />;
}
function downloadUploaded(d) {
  const a = document.createElement('a');
  a.href = d.fileData;
  a.download = d.fileName || d.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
function downloadDoc(d, projects, alerts) {
  if (d.fileData) return downloadUploaded(d);
  downloadPdf(`${d.name} - BuildCore Document`, [
    d,
    ...projects.slice(0, 5).map((p) => ({ code: p.code, project: p.name, client: p.client, status: p.status, progress: `${p.progress}%`, budget: p.budget })),
    ...alerts.slice(0, 5).map((a) => ({ alertLevel: a.level, title: a.title, detail: a.text, time: a.time })),
  ], {
    subtitle: 'Generated from BuildCore system data with project records, document status, ownership, approval tracking and active alerts.',
    summary: [['Document', d.name], ['Type', d.type], ['Status', d.status], ['Owner', d.owner || 'Admin'], ['Linked project', d.project || 'Multiple'], ['File', d.fileName || 'Generated']],
  });
}

export default function Documents() {
  const { managementMode } = useOutletContext();
  const { documents, addDocument, updateDocument, deleteDocument, projects, alerts, addAlert } = useData();
  const [modal, setModal] = useState(null);
  const [preview, setPreview] = useState(null);
  const [q, setQ] = useState('');
  const [type, setType] = useState('All');
  const rows = useMemo(() => documents.filter((d) => `${d.name} ${d.type} ${d.status} ${d.owner} ${d.project || ''}`.toLowerCase().includes(q.toLowerCase()) && (type === 'All' || d.type === type)), [documents, q, type]);

  function saveDocument(form) {
    const payload = {
      ...form,
      name: form.name || form.fileName || 'Uploaded document',
      owner: form.owner || 'Admin',
      status: form.status || 'Review',
      version: form.version || 'v1',
      uploadedAt: form.uploadedAt || new Date().toISOString(),
    };
    if (modal.type === 'new') {
      addDocument(payload);
      addAlert({ level: 'info', title: 'Document uploaded', text: `${payload.name} was uploaded for ${payload.owner}.`, time: 'now' });
    } else {
      updateDocument(modal.row.id, payload);
      addAlert({ level: 'success', title: 'Document updated', text: `${payload.name} was updated.`, time: 'now' });
    }
    setModal(null);
  }

  return <div className="page-stack">
    <div className="page-heading"><div><h1>Document Management</h1><p>Drawings, contracts, BOQs, RFIs — version-controlled with approval workflows</p></div><div className="page-actions"><button className="secondary-btn" onClick={() => downloadPdf('Document Register', rows, { subtitle: 'Full document register with status, owner, upload details, approval tracking and project links.' })}><Download size={16} /> Export</button>{managementMode && <button className="primary-btn" onClick={() => setModal({ type: 'new' })}><Upload size={16} /> Upload Document</button>}</div></div>
    <div className="kpi-grid"><div className="mini-panel"><p>Total Docs</p><h2>{documents.length}</h2></div><div className="mini-panel"><p>Pending Review</p><h2>{documents.filter(d => d.status === 'Review' || d.status === 'Pending').length}</h2></div><div className="mini-panel"><p>Approved</p><h2>{documents.filter(d => d.status === 'Approved').length}</h2></div><div className="mini-panel"><p>Uploaded Files</p><h2>{documents.filter(d => d.fileData).length}</h2></div></div>
    <div className="panel"><div className="toolbar"><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search documents..." /><select value={type} onChange={e => setType(e.target.value)}><option>All</option><option>Drawing</option><option>Contract</option><option>BOQ</option><option>RFI</option><option>Safety</option><option>Compliance</option><option>Report</option></select></div><table><thead><tr><th>Document</th><th>Type</th><th>Status</th><th>Owner</th><th>File</th><th>Actions</th></tr></thead><tbody>{rows.map(d => <tr key={d.id}><td><strong>{d.name}</strong>{d.fileName && <small>Uploaded file: {d.fileName}</small>}{d.description && <small>{d.description}</small>}</td><td>{d.type}</td><td><span className={`status-badge ${d.status?.includes('Missing') ? 'danger' : ''}`}>{d.status}</span></td><td>{d.owner}</td><td>{fmtSize(d.fileSize)}</td><td><button className="table-btn" onClick={() => setPreview(d)}><Eye size={15} /></button><button className="table-btn" onClick={() => downloadDoc(d, projects, alerts)}><Download size={15} /></button>{managementMode && <><button className="table-btn" onClick={() => setModal({ type: 'edit', row: d })}><Pencil size={15} /></button><button className="table-btn danger" onClick={() => confirm('Delete document?') && deleteDocument(d.id)}><Trash2 size={15} /></button></>}</td></tr>)}</tbody></table></div>
    {modal && <ActionModal title={modal.type === 'new' ? 'Upload document' : 'Edit document'} fields={fields} initial={modal.row || { status: 'Review', type: 'Drawing', owner: 'Admin', version: 'v1' }} onClose={() => setModal(null)} onSave={saveDocument} note="Upload files are saved into the system state and prepared for database storage. PDFs and images can be previewed directly." />}
    {preview && <Modal title="Document viewer" wide onClose={() => setPreview(null)}><div className="doc-viewer professional"><div className="doc-cover"><div className="doc-cover-left"><span className={`doc-status-icon ${preview.status?.includes('Missing') ? 'danger' : preview.status === 'Approved' ? 'success' : 'warning'}`}>{statusIcon(preview.status)}</span><div><h2>{preview.name}</h2><p>{preview.type} · {preview.status} · Owner: {preview.owner}</p></div></div><button className="secondary-btn" onClick={() => downloadDoc(preview, projects, alerts)}><Download size={16} /> Download</button></div><div className="doc-meta-grid"><span><b>Document ID</b>{preview.id}</span><span><b>Type</b>{preview.type}</span><span><b>Status</b>{preview.status}</span><span><b>Owner</b>{preview.owner || 'Admin'}</span><span><b>Version</b>{preview.version || 'v1'}</span><span><b>File</b>{preview.fileName || 'System generated'}</span><span><b>Size</b>{fmtSize(preview.fileSize)}</span><span><b>Uploaded</b>{preview.uploadedAt ? new Date(preview.uploadedAt).toLocaleString() : 'System record'}</span><span><b>Linked project</b>{preview.project || 'Portfolio-wide'}</span></div>{preview.fileData?.startsWith('data:application/pdf') ? <iframe className="doc-frame" src={preview.fileData} /> : preview.fileData?.startsWith('data:image') ? <img className="doc-image" src={preview.fileData} /> : <div className="generated-doc polished-doc"><div className="generated-doc-header"><FolderOpen size={28} /><div><h3>Generated BuildCore Document Preview</h3><p>This is a readable document layout generated from the data captured in the system.</p></div></div><section><h4>Document Summary</h4><div className="doc-summary-table"><span>Name</span><strong>{preview.name}</strong><span>Type</span><strong>{preview.type}</strong><span>Status</span><strong>{preview.status}</strong><span>Owner</span><strong>{preview.owner}</strong><span>Description</span><strong>{preview.description || 'No description captured yet.'}</strong></div></section><section><h4>Linked Project Records</h4>{projects.slice(0, 4).map(p => <div className="document-row" key={p.id}><strong>{p.code} · {p.name}</strong><span>{p.status} · {p.progress}% complete · R {(p.budget / 1000000).toFixed(1)}M</span></div>)}</section><section><h4>Approval & Alert Trail</h4>{alerts.slice(0, 4).map(a => <div className={`alert-item ${a.level}`} key={a.id}><div><strong>{a.level?.toUpperCase()} · {a.title}</strong><p>{a.text}</p></div></div>)}</section></div>}</div></Modal>}
  </div>;
}
