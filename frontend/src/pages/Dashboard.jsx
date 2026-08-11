import React from "react";
import { AlertTriangle, Banknote, ShieldCheck, TrendingUp, Truck, Users, FolderKanban, HardHat } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import KpiCard from '../components/KpiCard.jsx';
import ActionModal from '../components/ActionModal.jsx';
import { useData } from '../context/DataContext.jsx';
import { downloadPdf } from '../utils/exportUtils.js';

const colors = ['#ff6b1a','#111827','#22c55e','#38bdf8','#f59e0b'];
const iconMap = [FolderKanban, TrendingUp, Users, ShieldCheck, Banknote, Truck, HardHat, AlertTriangle];
const projectFields = [{name:'name',label:'Project name'},{name:'client',label:'Client'},{name:'location',label:'Location'},{name:'manager',label:'Manager'},{name:'budget',label:'Budget',type:'number'}];

export default function Dashboard(){
  const { managementMode } = useOutletContext();
  const { projects, alerts, addProject, dashboardKpis, dashboardCharts, executiveSummary, approvalQueue, auditLogs } = useData();
  const [modal, setModal] = useState(null);
  const alertCounts = useMemo(() => ({
    danger: alerts.filter(a=>a.level==='danger').length,
    warning: alerts.filter(a=>a.level==='warning').length,
    info: alerts.filter(a=>a.level==='info').length,
    success: alerts.filter(a=>a.level==='success').length,
  }), [alerts]);
  const dashboardRows = [...dashboardKpis, ...projects.slice(0, 8), ...alerts.slice(0, 8)];
  const liveMonthlyData = dashboardCharts?.monthly || [];
  const liveDailyData = dashboardCharts?.daily || [];
  const liveProjectMix = dashboardCharts?.projectMix || [];
  const liveWorkforceByTrade = dashboardCharts?.workforceByTrade || [];
  const currentMonth = dashboardCharts?.currentMonth || new Date().toLocaleString('en-ZA', { month: 'short', year: '2-digit' });
  const currentMonthYear = dashboardCharts?.currentMonthYear || new Date().toLocaleString('en-ZA', { month: 'long', year: 'numeric' });
  const currentYear = dashboardCharts?.currentYear || new Date().getFullYear();
  const currentDay = dashboardCharts?.currentDay || new Date().toLocaleDateString('en-ZA', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });

  return <div className="page-stack">
    <div className="page-heading"><div><h1>Executive Dashboard</h1><p>Live operational control centre. KPI cards are calculated from module data and cannot be edited on the dashboard.</p></div><div className="page-actions"><button className="secondary-btn" onClick={()=>downloadPdf('Executive Dashboard Report', dashboardRows, { subtitle:'Portfolio KPIs, project progress, budget burn and live system alerts.', summary:[['Active alerts', alerts.length], ['Danger', alertCounts.danger], ['Warnings', alertCounts.warning], ['Projects', projects.length], ['KPI cards', dashboardKpis.length], ['Source','BuildCore']] })}>Export PDF</button>{managementMode && <button className="primary-btn" onClick={()=>setModal({type:'newProject'})}>+ New Project</button>}</div></div>

    <div className="panel executive-summary-panel"><div><h3>Executive Summary</h3><p>{executiveSummary}</p><small className="muted">Charts automatically recognize {currentDay}. Daily charts show every day in {currentMonthYear}; monthly charts show Jan-Dec {currentYear}.</small></div><div className="summary-metrics"><span><b>{approvalQueue.length}</b><small>Pending approvals</small></span><span><b>{auditLogs.length}</b><small>Audit events</small></span><span><b>{currentMonth}</b><small>Current period</small></span></div></div>

    <div className="alert-summary-row">
      <div className="alert-summary danger"><b>{alertCounts.danger}</b><span>Danger</span></div>
      <div className="alert-summary warning"><b>{alertCounts.warning}</b><span>Warning</span></div>
      <div className="alert-summary info"><b>{alertCounts.info}</b><span>Info</span></div>
      <div className="alert-summary success"><b>{alertCounts.success}</b><span>Success</span></div>
    </div>

    <div className="kpi-grid eight dashboard-kpi-grid">
      {dashboardKpis.map((kpi, index) => {
        const Icon = iconMap[index % iconMap.length];
        return <div className="readonly-kpi" key={kpi.id}>
          <KpiCard title={kpi.title} value={kpi.value} trend={kpi.trend} icon={Icon}/>
        </div>
      })}
    </div>

    <div className="dashboard-grid">
      <div className="panel wide"><div className="panel-title"><div><h3>Revenue & Target</h3><p>Jan-Dec {currentYear} — values in R Million</p></div><span className="pill orange">Current: {currentMonth}</span></div><ResponsiveContainer width="100%" height={300}><AreaChart data={liveMonthlyData}><defs><linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ff6b1a" stopOpacity={0.35}/><stop offset="95%" stopColor="#ff6b1a" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name"/><YAxis/><Tooltip/><Area type="monotone" dataKey="revenue" stroke="#ff6b1a" strokeWidth={3} fill="url(#rev)"/><Line type="monotone" dataKey="target" stroke="#38bdf8" strokeWidth={2} strokeDasharray="5 5"/></AreaChart></ResponsiveContainer></div>
      <div className="panel"><div className="panel-title"><div><h3>Project Mix</h3><p>Active portfolio by sector (%)</p></div></div><ResponsiveContainer width="100%" height={300}><PieChart><Pie data={liveProjectMix} dataKey="value" nameKey="name" innerRadius={70} outerRadius={110} paddingAngle={3}>{liveProjectMix.map((_,i)=><Cell key={i} fill={colors[i%colors.length]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer><div className="legend-row">{liveProjectMix.length ? liveProjectMix.map((m,i)=><span key={m.name}><i style={{background:colors[i%colors.length]}}></i>{m.name}</span>) : <span>No project mix yet</span>}</div></div>
      <div className="panel wide"><div className="panel-title"><div><h3>Workforce by Trade</h3><p>Currently deployed across all sites</p></div></div><ResponsiveContainer width="100%" height={300}><BarChart data={liveWorkforceByTrade}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="trade"/><YAxis/><Tooltip/><Bar dataKey="count" fill="#ff6b1a" radius={[8,8,0,0]}/></BarChart></ResponsiveContainer></div>
      <div className="panel"><div className="panel-title"><div><h3>Safety Trend</h3><p>Every day in {currentMonthYear}</p></div></div><ResponsiveContainer width="100%" height={300}><LineChart data={liveDailyData}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name"/><YAxis/><Tooltip/><Line type="monotone" dataKey="incidents" stroke="#f59e0b" strokeWidth={3}/><Line type="monotone" dataKey="nearMiss" stroke="#ef4444" strokeWidth={3}/></LineChart></ResponsiveContainer></div>
      <div className="panel wide"><div className="panel-title"><div><h3>Active Projects</h3><p>Progress vs budget burn</p></div><span className="pill">{projects.filter(p=>p.status==='Active').length} live</span></div><div className="project-list">{projects.slice(0,5).map(p=><div className="project-card" key={p.id}><div><small>{p.code}</small><h4>{p.name} {p.status==='Delayed' && <b className="status-badge danger">DELAYED</b>}</h4><p>{p.location} · {p.manager}</p></div><strong>R {(p.budget/1000000).toFixed(1)}M <small>budget</small></strong><div className="progress-pair"><label>Progress <span>{p.progress}%</span><b><i style={{width:`${p.progress}%`}}></i></b></label><label>Budget burn <span>{p.burn}%</span><b><i style={{width:`${p.burn}%`}}></i></b></label></div></div>)}</div></div>
      <div className="panel alerts-panel"><div className="panel-title"><div><h3>Live Alerts</h3><p>System warnings, actions and success updates</p></div></div>{alerts.slice(0,8).map((a)=><div className={`alert-item ${a.level}`} key={a.id}><AlertTriangle size={18}/><div><strong>{a.title}</strong><p>{a.text}</p><small>{a.level.toUpperCase()} · {a.time}</small></div></div>)}</div>
    </div>
    {modal?.type==='newProject' && <ActionModal title="New project" fields={projectFields} initial={{status:'Planning'}} onClose={()=>setModal(null)} onSave={(form)=>{addProject(form);setModal(null)}}/>}
  </div>
}
