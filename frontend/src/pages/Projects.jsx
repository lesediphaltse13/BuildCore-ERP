import React from "react";
import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Download, Filter, Pencil, Trash2 } from 'lucide-react';
import ActionModal from '../components/ActionModal.jsx';
import { useData } from '../context/DataContext.jsx';
import { downloadCsv, downloadPdf } from '../utils/exportUtils.js';

const fields = [
  { name:'name', label:'Project name' }, { name:'client', label:'Client' }, { name:'location', label:'Location' }, { name:'manager', label:'Project manager' },
  { name:'status', label:'Status', type:'select', options:['Active','Delayed','Planning','Completed','On Hold'] }, { name:'budget', label:'Budget', type:'number' }, { name:'progress', label:'Progress %', type:'number' }, { name:'burn', label:'Budget burn %', type:'number' }
];

export default function Projects(){
 const { managementMode } = useOutletContext();
 const { projects, addProject, updateProject, deleteProject } = useData();
 const [modal, setModal] = useState(null);
 const [filter, setFilter] = useState('All');
 const [showFilters, setShowFilters] = useState(false);
 const [q, setQ] = useState('');
 const rows = useMemo(()=>projects.filter(p => (filter === 'All' || p.status === filter) && `${p.name} ${p.code} ${p.client} ${p.location} ${p.manager}`.toLowerCase().includes(q.toLowerCase())),[projects,filter,q]);
 return <div className="page-stack"><div className="page-heading"><div><h1>Projects</h1><p>{rows.length} shown · {projects.length} projects total · R{(projects.reduce((s,p)=>s+p.budget,0)/1e9).toFixed(2)}B portfolio value</p></div><div className="page-actions"><button className="secondary-btn" onClick={()=>downloadPdf('BuildCore Project Report', rows)}><Download size={16}/> Export PDF</button><button className="secondary-btn" onClick={()=>downloadCsv('buildcore-projects.xls', rows)}>Excel</button>{managementMode && <button className="primary-btn" onClick={()=>setModal({type:'new'})}>+ New Project</button>}</div></div>
 <div className="toolbar"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name, code, client, location, manager..."/><button className="secondary-btn" onClick={()=>setShowFilters(!showFilters)}><Filter size={16}/> Filters</button>{showFilters&&<select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Active</option><option>Delayed</option><option>Planning</option><option>Completed</option><option>On Hold</option></select>}</div>
 <div className="project-grid">{rows.map(p=><div className="project-tile" key={p.id}><div><small>{p.code}</small> <span className={`status-badge ${p.status.toLowerCase().replace(' ','-')}`}>{p.status}</span></div><h3>{p.name}</h3><p>{p.client}</p><div className="project-meta"><span>{p.location}</span><span>{p.manager}</span></div><label>Progress <b>{p.progress}%</b></label><div className="bar"><i style={{width:`${p.progress}%`}}></i></div><label>Spend <b>{p.burn}%</b></label><div className="bar"><i style={{width:`${p.burn}%`}}></i></div>{managementMode && <div className="row-actions"><button onClick={()=>setModal({type:'edit', row:p})}><Pencil size={16}/> Edit</button><button className="danger" onClick={()=>confirm('Delete this project?') && deleteProject(p.id)}><Trash2 size={16}/> Delete</button></div>}</div>)}</div>
 {modal && <ActionModal title={modal.type==='new'?'New project':'Edit project'} fields={fields} initial={modal.row || {status:'Planning'}} onClose={()=>setModal(null)} onSave={(form)=>{modal.type==='new'?addProject(form):updateProject(modal.row.id, form);setModal(null)}}/>}</div>
}
