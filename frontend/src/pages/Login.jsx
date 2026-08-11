import React from "react";
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Lock, User, Mail, ShieldCheck } from 'lucide-react';
import http from '../api/http.js';
import { useData } from '../context/DataContext.jsx';

export default function Login(){
 const nav=useNavigate();
 const { userAccounts, createUserAccount } = useData();
 const needsSetup = userAccounts.length === 0;
 const [name,setName]=useState('');
 const [email,setEmail]=useState(needsSetup ? '' : '');
 const [password,setPassword]=useState('');
 const [confirm,setConfirm]=useState('');
 const [error,setError]=useState('');
 const title = useMemo(() => needsSetup ? 'Create first Super Admin' : 'Sign in', [needsSetup]);

 async function signIn(e){
  e.preventDefault();
  setError('');
  if (needsSetup) {
    if (!name.trim() || !email.trim() || !password) return setError('Enter your name, email and password.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (password !== confirm) return setError('Passwords do not match.');
    const account = createUserAccount({ name, email, password, role:'Super Admin' });
    localStorage.setItem('buildcore-user', JSON.stringify({name: account.name, role: account.role, email: account.email}));
    nav('/dashboard');
    return;
  }
  const account = userAccounts.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!account) return setError('Invalid email or password. Ask a Super Admin to create your account.');
  try{ await http.post('/Auth/login',{email,password}); }catch{ /* local fallback */ }
  localStorage.setItem('buildcore-user', JSON.stringify({name: account.name, role: account.role, email: account.email}));
  nav('/dashboard');
 }
 return <div className="login-screen premium-login">
   <section className="login-hero">
     <div className="login-brand"><span><Building2 size={28}/></span><div><h1>BuildCore</h1><p>Construction Operations OS</p></div></div>
     <div className="hero-copy"><h2>Projects. People.<br/><em>Plant.</em></h2><p>Start with a clean system, create the first Super Admin, then add users and permissions from Settings.</p></div>
     <small>ROLE-BASED ACCESS · AUDIT-READY · SOUTH AFRICA</small>
   </section>
   <section className="login-panel-wrap"><form className="login-card" onSubmit={signIn}><h2>{title}</h2><p>{needsSetup ? 'No accounts exist yet. Create the first management account.' : 'Access your assigned construction operations module.'}</p>{error&&<div className="form-error">{error}</div>}
   {needsSetup && <label><span>Full name</span><div><User size={17}/><input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Lesedi Phalatse" /></div></label>}
   <label><span>Email</span><div><Mail size={17}/><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.co.za" /></div></label>
   <label><span>Password</span><div><Lock size={17}/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimum 6 characters" /></div></label>
   {needsSetup && <label><span>Confirm password</span><div><ShieldCheck size={17}/><input type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Repeat password" /></div></label>}
   <button>{needsSetup ? 'Create Super Admin →' : '→ Sign in'}</button>
   {!needsSetup && <small className="login-help">Accounts are created by Super Admins in Settings → System Users.</small>}
   </form></section>
  </div>
}
