import React from "react";
import { useEffect, useMemo, useRef, useState } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Building2, ChevronDown, FolderKanban, LayoutDashboard, LogOut, Moon, Search, Settings, ShieldAlert, Sun, Truck, Users, Banknote, FileText, BarChart3, Package, Activity, X, Lock } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { allowedPageKeys, canManagePage, defaultPathForRole, pageDefinitions } from '../engines/permissionEngine.js';

const iconMap = {
  dashboard: LayoutDashboard,
  projects: FolderKanban,
  progress: Activity,
  workforce: Users,
  equipment: Truck,
  materials: Package,
  safety: ShieldAlert,
  finance: Banknote,
  documents: FileText,
  reports: BarChart3,
  settings: Settings,
};

function readUser() {
  try { return JSON.parse(localStorage.getItem('buildcore-user')) || null; } catch { return null; }
}

function pathToPageKey(pathname) {
  return Object.entries(pageDefinitions).find(([, page]) => page.path === pathname)?.[0] || 'dashboard';
}

export default function AppLayout(){
  const navigate = useNavigate();
  const location = useLocation();
  const { alerts, dismissAlert, apiStatus, runGlobalSearch, rolePermissions } = useData();
  const currentUser = readUser();
  const role = currentUser?.role || 'Guest';
  const pageKey = pathToPageKey(location.pathname);
  const canUseManagerMode = canManagePage(rolePermissions, role, pageKey);
  const [dark, setDark] = useState(() => localStorage.getItem('buildcore-theme') === 'dark');
  const [menuOpen, setMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('buildcore-collapsed') === 'true');
  const [managementMode, setManagementMode] = useState(() => localStorage.getItem('buildcore-management') === 'true');
  const [query, setQuery] = useState('');
  const accountRef = useRef(null);
  const alertsRef = useRef(null);

  const allowedKeys = useMemo(() => allowedPageKeys(rolePermissions, role), [rolePermissions, role]);
  const links = useMemo(() => allowedKeys.map((key) => [pageDefinitions[key].label, pageDefinitions[key].path, iconMap[key], key]), [allowedKeys]);
  const effectiveManagementMode = Boolean(managementMode && canUseManagerMode);

  const filtered = useMemo(() => {
    const moduleItems = links.map(([label, path]) => ({ label, path, meta: 'Module' }));
    const engineResults = runGlobalSearch ? runGlobalSearch(query) : [];
    const permittedResults = engineResults.filter((item) => {
      const match = Object.values(pageDefinitions).find((page) => page.path === item.path);
      if (!match) return true;
      return links.some(([, path]) => path === item.path);
    });
    const all = [...moduleItems, ...permittedResults];
    return query ? all.filter((item) => `${item.label} ${item.meta}`.toLowerCase().includes(query.toLowerCase())).slice(0, 12) : [];
  }, [query, runGlobalSearch, links]);

  const alertCounts = useMemo(() => ({ danger: alerts.filter(a => a.level === 'danger').length, warning: alerts.filter(a => a.level === 'warning').length, info: alerts.filter(a => a.level === 'info').length, success: alerts.filter(a => a.level === 'success').length }), [alerts]);
  const alertPriority = alertCounts.danger ? 'danger' : alertCounts.warning ? 'warning' : alertCounts.info ? 'info' : alertCounts.success ? 'success' : 'none';

  useEffect(() => {
    if (!currentUser) navigate('/login', { replace: true });
  }, [currentUser, navigate]);

  useEffect(() => {
    if (currentUser && links.length && !links.some(([, path]) => path === location.pathname)) {
      navigate(defaultPathForRole(rolePermissions, role), { replace: true });
    }
  }, [currentUser, links, location.pathname, navigate, rolePermissions, role]);

  useEffect(() => {
    if (!canUseManagerMode && managementMode) setManagementMode(false);
  }, [canUseManagerMode, managementMode]);

  useEffect(() => { document.body.classList.toggle('dark-theme', dark); localStorage.setItem('buildcore-theme', dark ? 'dark' : 'light'); }, [dark]);
  useEffect(() => { localStorage.setItem('buildcore-management', managementMode ? 'true' : 'false'); }, [managementMode]);
  useEffect(() => { localStorage.setItem('buildcore-collapsed', collapsed ? 'true' : 'false'); }, [collapsed]);
  useEffect(() => {
    const close = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) setMenuOpen(false);
      if (alertsRef.current && !alertsRef.current.contains(e.target)) setAlertsOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  function signOut() {
    localStorage.removeItem('buildcore-user');
    localStorage.removeItem('buildcore-management');
    navigate('/login', { replace: true });
  }

  if (!currentUser) return null;

  return <div className={`app-shell ${collapsed ? 'collapsed' : ''}`}>
   <aside className="sidebar">
    <div className="brand"><div className="brand-icon"><Building2 size={22}/></div><div className="brand-text"><h1>BuildCore</h1><p>CONSTRUCTION OS</p></div></div>
    <nav className="nav-links">{links.map(([label,path,Icon])=><NavLink key={path} to={path} title={label} className={({isActive})=>isActive?'nav-link active':'nav-link'}><Icon size={17}/><span>{label}</span></NavLink>)}</nav>
    <button className="collapse-btn" title={collapsed ? 'Open sidebar' : 'Collapse sidebar'} onClick={()=>setCollapsed(!collapsed)}><span className="collapse-icon">{collapsed ? '›' : '‹'}</span><span>{collapsed ? 'Open' : 'Collapse'}</span></button>
   </aside>

   <main className="main-area">
    <header className="topbar">
      <div className="search-wrap"><Search size={18}/><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search projects, workers, equipment..." />{query && <div className="search-results">{filtered.length ? filtered.map((item)=><button key={`${item.path}-${item.label}`} onClick={()=>{navigate(item.path);setQuery('')}}><strong>{item.label}</strong><small>{item.meta}</small></button>) : <span>No matches found</span>}</div>}</div>
      <div className="top-actions">
        <span className={`site-status ${apiStatus==='connected'?'':'warning'}`}>● {apiStatus==='connected' ? 'Database connected' : 'Local mode'}</span>
        <span className={`manager-chip ${!canUseManagerMode ? 'locked' : ''}`}>{effectiveManagementMode ? 'Manager Mode ON' : canUseManagerMode ? 'View Mode' : 'View Only'}</span>
        <button className="icon-btn" title="Switch theme" onClick={()=>setDark(!dark)}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button>
        <div className="alerts-wrap" ref={alertsRef}>
          <button className={`icon-btn alert-dot ${alertPriority}`} title="Alerts" onClick={()=>setAlertsOpen(!alertsOpen)}><Bell size={18}/><em>{alerts.length}</em></button>
          {alertsOpen && <div className="alerts-popover"><div className="popover-head"><strong>Alerts</strong><span>{alerts.length} total</span></div><div className="popover-alert-summary"><span className="danger">{alertCounts.danger} danger</span><span className="warning">{alertCounts.warning} warning</span><span className="info">{alertCounts.info} info</span><span className="success">{alertCounts.success} success</span></div>{alerts.length ? alerts.map((a)=><div className={`popover-alert ${a.level}`} key={a.id}><span></span><div><strong>{a.title}</strong><p>{a.text}</p><small>{a.level?.toUpperCase()} · {a.time}</small></div><button onClick={()=>dismissAlert(a.id)}><X size={14}/></button></div>) : <div className="empty-state">No active alerts.</div>}</div>}
        </div>
        <div className="account-wrap" ref={accountRef}>
          <button className="account-btn" onClick={()=>setMenuOpen(!menuOpen)}><span className="avatar">{currentUser.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}</span><span><strong>{currentUser.name}</strong><small>{currentUser.role}</small></span><ChevronDown size={16}/></button>
          {menuOpen && <div className="account-menu"><h3>My Account</h3><button onClick={()=>{navigate('/settings');setMenuOpen(false)}}><Settings size={17}/> Settings</button><label className={`mode-toggle ${!canUseManagerMode ? 'disabled' : ''}`}><span>{canUseManagerMode ? 'Management Mode' : 'Management locked'}</span><input type="checkbox" disabled={!canUseManagerMode} checked={effectiveManagementMode} onChange={(e)=>setManagementMode(e.target.checked)} /><i></i></label><p>{canUseManagerMode ? (effectiveManagementMode ? 'Add, edit, delete and status controls are active for this page.' : 'View-only mode is active.') : 'Your role does not have create/edit/delete permission on this page.'}</p><button onClick={signOut}><LogOut size={17}/> Sign out</button></div>}
        </div>
      </div>
    </header>
    <section className="content-area"><Outlet context={{managementMode: effectiveManagementMode, currentUser, role, canUseManagerMode}}/></section>
   </main>
  </div>
}
