import React from "react";
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Camera, Download, Pencil, Trash2, X } from 'lucide-react';
import ActionModal from '../components/ActionModal.jsx';
import { useData } from '../context/DataContext.jsx';
import { downloadCsv, downloadPdf } from '../utils/exportUtils.js';
const fields=[{name:'project',label:'Project'},{name:'work',label:'Work completed',type:'textarea'},{name:'delays',label:'Delays / reason for lost hours',type:'textarea'},{name:'lost',label:'Hours lost',placeholder:'e.g. 2h'},{name:'productive',label:'Productive hours',placeholder:'e.g. 8h'},{name:'workforce',label:'Workforce',type:'number'},{name:'weather',label:'Weather'},{name:'photo',label:'Attach progress image',type:'file',accept:'image/*'}];
export default function SiteProgress(){
 const {managementMode}=useOutletContext();
 const {siteReports,addSiteReport,updateSiteReport,deleteSiteReport,addSitePhoto,deleteSitePhoto,addAlert}=useData();
 const [modal,setModal]=useState(null);const [q,setQ]=useState('');
 const rows=siteReports.filter(r=>`${r.project} ${r.code} ${r.work} ${r.delays}`.toLowerCase().includes(q.toLowerCase()));
 useEffect(()=>{async function loadWeather(){try{const pos=await new Promise(res=>navigator.geolocation?.getCurrentPosition(res,()=>res({coords:{latitude:-25.7479,longitude:28.2293}})));const {latitude,longitude}=pos.coords;const data=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`).then(r=>r.json());const temp=Math.round(data.current?.temperature_2m??24);siteReports.forEach(r=>{if(!r.weather||r.weather==='Loading weather...')updateSiteReport(r.id,{weather:`Auto weather · ${temp}°C`})});}catch{siteReports.forEach(r=>{if(!r.weather||r.weather==='Loading weather...')updateSiteReport(r.id,{weather:'Auto weather unavailable'})});}}loadWeather();},[]);
 function saveReport(form){
   const payload={...form};
   const photo=form.fileData;
   delete payload.fileData; delete payload.fileName; delete payload.fileType; delete payload.fileSize; delete payload.photo;
   if(modal.type==='new'){
     addSiteReport({...payload, photos: photo ? [photo] : []});
     addAlert({level:'info', title:'New site report captured', text:`${payload.project || 'Site'} report was added with ${payload.lost || '0h'} lost hours.`, time:'now'});
   } else {
     updateSiteReport(modal.row.id,payload);
     if(photo) addSitePhoto(modal.row.id,photo);
   }
   setModal(null);
 }
 return <div className="page-stack"><div className="page-heading"><div><h1>Site Progress</h1><p>Daily site reports, observations, progress photos, delays and hours lost. Management enters lost hours in each daily report.</p></div><div className="page-actions"><button className="secondary-btn" onClick={()=>downloadPdf('Site Progress Report',rows,{subtitle:'Daily site progress, weather, workforce, productive hours, lost hours and delay reasons.'})}><Download size={16}/> Export PDF</button><button className="secondary-btn" onClick={()=>downloadCsv('site-progress.xlsx',rows)}>Excel</button>{managementMode&&<button className="primary-btn" onClick={()=>setModal({type:'new'})}>+ New site report</button>}</div></div><div className="toolbar"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search site reports..."/></div><div className="site-report-grid">{rows.map(r=><div className="panel" key={r.id}><div className="panel-title"><div><h3>Daily Report · {r.code}</h3><p>{r.project}</p></div><span className="pill">{r.weather}</span></div><div className="site-stats"><span><b>{r.workforce}</b><small>Workforce</small></span><span><b>{r.productive}</b><small>Productive</small></span><span><b>{r.lost}</b><small>Lost</small></span></div><h4>Work completed</h4><p>{r.work}</p><h4>Delays / hours lost reason</h4><p>{r.delays}</p><div className="photo-grid">{(r.photos||[]).map((src,i)=><div key={i} className="photo-box"><button className="photo-thumb" onClick={()=>window.open(src,'_blank')}><img src={src}/></button>{managementMode&&<button className="photo-delete" title="Delete image" onClick={()=>confirm('Delete this progress image?')&&deleteSitePhoto(r.id,i)}><X size={14}/></button>}</div>)}{managementMode&&<label className="photo-upload"><Camera size={18}/><input type="file" accept="image/*" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{addSitePhoto(r.id,reader.result);addAlert({level:'success',title:'Progress image uploaded',text:`Image added to ${r.project}.`,time:'now'});};reader.readAsDataURL(file);}}/></label>}</div>{managementMode&&<div className="row-actions"><button onClick={()=>setModal({type:'edit',row:r})}><Pencil size={16}/> Edit report</button><button className="danger" onClick={()=>confirm('Delete report?')&&deleteSiteReport(r.id)}><Trash2 size={16}/> Delete</button></div>}</div>)}</div>{modal&&<ActionModal title={modal.type==='new'?'New site report':'Edit site report'} fields={fields} initial={modal.row||{productive:'8h',lost:'0h'}} onClose={()=>setModal(null)} onSave={saveReport}/>}</div>
}
