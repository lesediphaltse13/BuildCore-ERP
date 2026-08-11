import React from "react";
export default function KpiCard({ title, value, subtitle, trend, icon: Icon }) {
  return <div className="kpi-card">
    <div>
      <p>{title}</p>
      <h2>{value}</h2>
      <span className={trend?.startsWith('-') ? 'trend down' : 'trend'}>{trend || subtitle}</span>
    </div>
    {Icon && <div className="kpi-icon"><Icon size={22}/></div>}
  </div>;
}
