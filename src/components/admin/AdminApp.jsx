import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Sidebar, Topbar } from '../common/Layout';
import DarkVeil from '../common/DarkVeil';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ADMIN_NAV = [
  { label:'Overview', items:[
    { icon:'◉', label:'Dashboard',        path:'/dashboard' },
    { icon:'◈', label:'Appointments',     path:'/appointments' },
    { icon:'◎', label:'Payments',         path:'/payments' },
  ]},
  { label:'Management', items:[
    { icon:'◇', label:'Manage Users',     path:'/users' },
    { icon:'◆', label:'Manage Doctors',   path:'/doctors' },
    { icon:'⬡', label:'Lab Orders',       path:'/lab-orders' },
    { icon:'◉', label:'Medicine Orders',  path:'/medicine-orders' },
    { icon:'◈', label:'Billing',          path:'/billing' },
    { icon:'◎', label:'Reports',          path:'/reports' },
  ]},
  { label:'System', items:[
    { icon:'⚙', label:'Settings',         path:'/settings' },
  ]},
];

/* ── HERO BANNER ── */
function Hero({ title, subtitle, actions, gradient }) {
  return (
    <div style={{ background: gradient || 'linear-gradient(125deg,#1c1510 0%,#2d2550 50%,#4f46e5 100%)', borderRadius:20, padding:'30px 36px', color:'white', marginBottom:22, position:'relative', overflow:'hidden', boxShadow:'0 12px 40px rgba(28,21,16,.2)' }}>
      <div style={{ position:'absolute', top:-70, right:-50, width:260, height:260, borderRadius:'50%', background:'rgba(99,102,241,.15)' }} />
      <div style={{ position:'absolute', bottom:-50, right:180, width:140, height:140, borderRadius:'50%', background:'rgba(255,255,255,.04)' }} />
      <div style={{ fontFamily:'DM Serif Display,serif', fontSize:'1.8rem', fontStyle:'italic', marginBottom:7, position:'relative', zIndex:1 }}>{title}</div>
      <p style={{ opacity:.78, fontSize:'.87rem', marginBottom:18, position:'relative', zIndex:1 }}>{subtitle}</p>
      <div style={{ display:'flex', gap:9, position:'relative', zIndex:1 }}>{actions}</div>
    </div>
  );
}

/* ══════════════════
   DASHBOARD
══════════════════ */
function AdminDashboard() {
  const { API } = useAuth();
  const [stats, setStats] = useState({ totalPatients:124, totalDoctors:9, totalAppointments:312, revenue:340000, pendingVerifications:2 });
  const [broadcastModal, setBroadcastModal] = useState(false);
  const [broadcastMsg, setBroadcastMsg] = useState('');
  useEffect(() => { API.get('/admin/stats').then(r => setStats(r.data.data || stats)).catch(() => {}); }, []);

  const barData = [42,58,51,67,74,88];
  const months = ['Sep','Oct','Nov','Dec','Jan','Feb'];
  const maxV = Math.max(...barData);

  const activities = [
    { icon:'👤', text:'New patient Rahul Verma registered', time:'2 min ago', col:'var(--indigo-500)' },
    { icon:'📅', text:'Dr. Sharma confirmed appointment', time:'15 min ago', col:'var(--sky-500)' },
    { icon:'💊', text:'Prescription #RX-041 issued by Dr. Mehta', time:'32 min ago', col:'var(--emerald-500)' },
    { icon:'💳', text:'Payment ₹1,500 received from Priya Sharma', time:'1 hr ago', col:'var(--amber-500)' },
    { icon:'🧪', text:'Lab report CBC ready for Arjun Kumar', time:'2 hrs ago', col:'var(--violet-500)' },
    { icon:'⚠️', text:'Lab order LAB-007 pending review', time:'3 hrs ago', col:'var(--rose-500)' },
  ];

  return (
    <div className="page">
      <Hero
        title="Hospital Management Overview"
        subtitle="Real-time performance dashboard — updated continuously."
        actions={<>
          <button className="btn btn-sm" style={{ background:'rgba(255,255,255,.15)', color:'white', border:'1px solid rgba(255,255,255,.25)' }} onClick={() => toast.success('Generating report…')}>📊 Report</button>
          <button className="btn btn-sm" style={{ background:'rgba(255,255,255,.15)', color:'white', border:'1px solid rgba(255,255,255,.25)' }} onClick={() => setBroadcastModal(true)}>📣 Broadcast</button>
          <button className="btn btn-sm" style={{ background:'rgba(255,255,255,.15)', color:'white', border:'1px solid rgba(255,255,255,.25)' }} onClick={() => toast.success('Backup initiated…')}>💾 Backup</button>
        </>}
      />

      <div className="grid-4 mb-6">
        {[['👥','var(--indigo-50)','var(--indigo-600)',stats.totalPatients||124,'Total Patients','↑ 8 this week','up'],
          ['👨‍⚕️','#FEF3C7','var(--amber-600)',stats.totalDoctors||9,'Active Doctors','2 pending verify','warn'],
          ['📅','var(--emerald-50,#ECFDF5)','var(--emerald-500)',stats.totalAppointments||312,'Appointments','↑ 12 today','up'],
          ['💰','var(--rose-50)','var(--rose-500)',`₹${((stats.revenue||340000)/1000).toFixed(0)}K`,'Monthly Revenue','↑ 18% vs last','up'],
        ].map(([ic,bg,col,v,l,chg,cls]) => (
          <div className="stat-card" key={l}>
            <div className="sc-icon" style={{ background:bg, color:col }}>{ic}</div>
            <div className="sc-val">{v}</div>
            <div className="sc-lbl">{l}</div>
            <div className={`sc-chg ${cls}`}>{chg}</div>
          </div>
        ))}
      </div>

      <div className="grid-2 mb-6">
        <div className="card">
          <div className="card-header"><div className="card-title">Patient Admissions — 6 Months</div></div>
          <div className="card-body">
            <div style={{ display:'flex', alignItems:'flex-end', gap:12, height:160 }}>
              {barData.map((d,i) => (
                <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                  <div style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'.66rem', color:'var(--indigo-600)', fontWeight:600 }}>{d}</div>
                  <div className="chart-bar" style={{ width:'100%', height:`${(d/maxV)*120}px`, background:'linear-gradient(180deg,var(--indigo-400),var(--indigo-700))' }}
                    onClick={() => toast.success(`${months[i]}: ${d} patients`)} />
                  <div style={{ fontSize:'.7rem', color:'var(--warm-400)', fontWeight:600 }}>{months[i]}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">Recent Activity</div></div>
          <div style={{ overflowY:'auto', maxHeight:240 }}>
            {activities.map((a,i) => (
              <div key={i} style={{ display:'flex', gap:11, padding:'11px 16px', borderBottom:'1px solid var(--border)' }}>
                <div style={{ width:30, height:30, borderRadius:9, background:`${a.col}18`, border:`1px solid ${a.col}30`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, flexShrink:0 }}>{a.icon}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:'.81rem', fontWeight:500 }}>{a.text}</div>
                  <div style={{ fontSize:'.7rem', color:'var(--warm-400)', marginTop:2 }}>{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">Appointment Status Breakdown</div></div>
        <div className="card-body" style={{ display:'flex', gap:16, flexWrap:'wrap' }}>
          {[['Confirmed',48,'var(--emerald-500)','var(--emerald-50)'],
            ['Pending',23,'var(--amber-500)','var(--amber-50)'],
            ['Completed',195,'var(--indigo-500)','var(--indigo-50)'],
            ['Cancelled',18,'var(--rose-500)','var(--rose-50)'],
            ['No-Show',6,'var(--warm-400)','var(--bg-2)']
          ].map(([l,v,col,bg]) => (
            <div key={l} style={{ flex:1, minWidth:110, textAlign:'center', padding:'16px 12px', background:bg, borderRadius:12, border:`1.5px solid ${col}30` }}>
              <div style={{ fontFamily:'DM Serif Display,serif', fontSize:'1.8rem', color:col }}>{v}</div>
              <div style={{ fontSize:'.75rem', color:'var(--warm-600)', marginTop:4, fontWeight:600 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      {broadcastModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setBroadcastModal(false)}>
          <div className="modal" style={{maxWidth:480}}>
            <div className="modal-header"><div className="modal-title">📣 Broadcast Message</div><button className="modal-close" onClick={() => setBroadcastModal(false)}>✕</button></div>
            <div className="modal-body">
              <div style={{padding:'12px 14px',background:'var(--amber-50)',border:'1.5px solid var(--amber-200)',borderRadius:10,marginBottom:16,fontSize:'.84rem',color:'var(--amber-700)'}}>
                📢 This message will be sent to ALL registered patients.
              </div>
              <div className="form-group"><label className="form-label">Message Template</label>
                <select className="form-control" onChange={e => setBroadcastMsg(e.target.value)}>
                  <option value="">Select a template…</option>
                  <option value="The hospital will be closed on the upcoming public holiday. Please reschedule any appointments as needed.">Hospital Closure Notice</option>
                  <option value="We are pleased to announce new specialist clinics now available. Book your appointment through the patient portal.">New Services Available</option>
                  <option value="Reminder: Please ensure your contact information is up to date in the patient portal.">Update Contact Info</option>
                  <option value="Health tip: Regular check-ups are important. Schedule your annual health check today.">Health Reminder</option>
                </select>
              </div>
              <div className="form-group"><label className="form-label">Custom Message</label>
                <textarea className="form-control" rows={4} value={broadcastMsg} onChange={e => setBroadcastMsg(e.target.value)} placeholder="Type your broadcast message here…" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setBroadcastModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => {
                if (!broadcastMsg.trim()) { toast.error('Write a message first'); return; }
                toast.success('📣 Broadcast sent to all 124 patients!');
                setBroadcastModal(false); setBroadcastMsg('');
              }}>📤 Send Broadcast</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════
   ALL APPOINTMENTS (with notification to patient)
══════════════════ */
function AllAppointments() {
  const { API } = useAuth();
  const [appts, setAppts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [notifModal, setNotifModal] = useState(null);
  const [notifMsg, setNotifMsg] = useState('');
  const [viewAppt, setViewAppt] = useState(null);

  useEffect(() => {
    API.get('/admin/appointments').then(r => setAppts(r.data.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const SAMPLE = [
    { _id:'a1', patient:{ name:'Arjun Kumar' }, doctor:{ name:'Dr. R. Sharma' }, date:'Feb 25, 2025', timeSlot:'10:00 AM', type:'in-person', status:'confirmed', amount:1500 },
    { _id:'a2', patient:{ name:'Priya Sharma' }, doctor:{ name:'Dr. P. Mehta' }, date:'Feb 25, 2025', timeSlot:'11:30 AM', type:'video', status:'pending', amount:800 },
    { _id:'a3', patient:{ name:'Rajan Mehta' }, doctor:{ name:'Dr. A. Khan' }, date:'Feb 20, 2025', timeSlot:'9:30 AM', type:'in-person', status:'completed', amount:1200 },
    { _id:'a4', patient:{ name:'Sunita Roy' }, doctor:{ name:'Dr. S. Gupta' }, date:'Feb 18, 2025', timeSlot:'2:00 PM', type:'in-person', status:'cancelled', amount:0 },
  ];

  const display = (loading ? [] : (appts.length > 0 ? appts : SAMPLE)).filter(a => filter === 'all' || a.status === filter);

  const sendNotif = () => {
    if (!notifMsg.trim()) { toast.error('Write a message first'); return; }
    toast.success(`✅ Notification sent to ${notifModal?.patient?.name || 'patient'}!`);
    setNotifModal(null); setNotifMsg('');
  };

  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{ marginBottom:0 }}>
          <h2>All Appointments</h2>
          <p>View, manage and send notifications to patients</p>
        </div>
      </div>
      <div style={{ display:'flex', gap:6, marginBottom:16 }}>
        {[['all','All'],['confirmed','Confirmed'],['pending','Pending'],['completed','Completed'],['cancelled','Cancelled']].map(([v,l]) => (
          <button key={v} className={`filter-pill ${filter===v?'active':''}`} onClick={() => setFilter(v)}>{l}</button>
        ))}
      </div>
      <div className="card">
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Patient</th><th>Doctor</th><th>Date & Time</th><th>Type</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} style={{ textAlign:'center', padding:28 }}><div className="spinner" style={{ margin:'auto' }} /></td></tr>
                : display.map((a,i) => (
                  <tr key={a._id||i}>
                    <td><strong>{a.patient?.name||'—'}</strong></td>
                    <td style={{ fontSize:'.83rem' }}>{a.doctor?.name||'—'}</td>
                    <td style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'.76rem' }}>{typeof a.date==='string'?a.date:new Date(a.date).toLocaleDateString()} · {a.timeSlot||'—'}</td>
                    <td><span className={`badge ${a.type==='video'?'badge-violet':'badge-indigo'}`} style={{ textTransform:'capitalize' }}>{a.type}</span></td>
                    <td style={{ fontFamily:'IBM Plex Mono,monospace', fontWeight:600 }}>{a.amount ? `₹${a.amount.toLocaleString()}` : '—'}</td>
                    <td><span className={`badge ${a.status==='confirmed'?'badge-green':a.status==='pending'?'badge-amber':a.status==='completed'?'badge-indigo':'badge-rose'}`} style={{ textTransform:'capitalize' }}>{a.status}</span></td>
                    <td>
                      <div style={{ display:'flex', gap:5 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => setViewAppt(a)}>View</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => { setNotifModal(a); setNotifMsg(''); }}>🔔 Notify</button>
                      </div>
                    </td>
                  </tr>
                ))
              }
              {!loading && display.length === 0 && <tr><td colSpan={7} style={{ textAlign:'center', padding:28, color:'var(--warm-400)' }}>No appointments found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Appointment Modal */}
      {viewAppt && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setViewAppt(null)}>
          <div className="modal" style={{maxWidth:500}}>
            <div className="modal-header">
              <div className="modal-title">📋 Appointment Details</div>
              <button className="modal-close" onClick={() => setViewAppt(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14}}>
                {[['Patient',viewAppt.patient?.name||'—'],['Doctor',viewAppt.doctor?.name||'—'],['Date',typeof viewAppt.date==='string'?viewAppt.date:new Date(viewAppt.date).toLocaleDateString()],['Time',viewAppt.timeSlot||'—'],['Type',viewAppt.type||'In-Person'],['Amount',viewAppt.amount?`₹${viewAppt.amount.toLocaleString()}`:'—']].map(([k,v])=>(
                  <div key={k} style={{background:'var(--bg)',padding:'10px 13px',borderRadius:9,border:'1px solid var(--border)'}}>
                    <div style={{fontSize:'.64rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--warm-400)',marginBottom:3}}>{k}</div>
                    <strong style={{fontSize:'.85rem'}}>{v}</strong>
                  </div>
                ))}
              </div>
              <div style={{padding:'11px 14px',background:'var(--indigo-50)',border:'1.5px solid var(--indigo-100)',borderRadius:10,marginBottom:12}}>
                <div style={{fontSize:'.64rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--indigo-600)',marginBottom:4}}>Status</div>
                <span className={`badge ${viewAppt.status==='confirmed'?'badge-green':viewAppt.status==='pending'?'badge-amber':viewAppt.status==='completed'?'badge-indigo':'badge-rose'}`} style={{textTransform:'capitalize',fontSize:'.8rem'}}>{viewAppt.status}</span>
              </div>
              {viewAppt.reason && <div style={{padding:'11px 14px',background:'var(--bg)',border:'1px solid var(--border)',borderRadius:10}}>
                <div style={{fontSize:'.64rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--warm-400)',marginBottom:4}}>Reason</div>
                <p style={{fontSize:'.87rem'}}>{viewAppt.reason}</p>
              </div>}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setViewAppt(null)}>Close</button>
              <button className="btn btn-outline" onClick={() => { setNotifModal(viewAppt); setNotifMsg(''); setViewAppt(null); }}>🔔 Send Notification</button>
            </div>
          </div>
        </div>
      )}

      {/* Notification Modal */}
      {notifModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setNotifModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">🔔 Send Notification</div>
              <button className="modal-close" onClick={() => setNotifModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ padding:'12px 14px', background:'var(--indigo-50)', border:'1.5px solid var(--indigo-100)', borderRadius:10, marginBottom:16 }}>
                <div style={{ fontWeight:700, fontSize:'.9rem' }}>{notifModal.patient?.name}</div>
                <div style={{ fontSize:'.78rem', color:'var(--warm-400)', marginTop:2 }}>Appointment: {notifModal.timeSlot || notifModal.date} — {notifModal.doctor?.name}</div>
              </div>
              <div className="form-group">
                <label className="form-label">Notification Type</label>
                <select className="form-control" onChange={e => setNotifMsg(e.target.value)} value={notifMsg}>
                  <option value="">Select a template…</option>
                  <option value="Your appointment has been confirmed. Please arrive 10 minutes early.">Appointment Confirmed</option>
                  <option value="Reminder: You have an upcoming appointment tomorrow. Please don't forget.">Appointment Reminder</option>
                  <option value="Your lab results are ready. Please visit the hospital or check your patient portal.">Lab Results Ready</option>
                  <option value="You have a pending payment for your recent visit. Please complete the payment at your earliest convenience.">Payment Reminder</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Custom Message</label>
                <textarea className="form-control" rows={3} value={notifMsg} onChange={e => setNotifMsg(e.target.value)} placeholder="Type a notification message for the patient…" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setNotifModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={sendNotif}>📤 Send Notification</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════
   PAYMENTS (Admin view with ability to notify patients)
══════════════════ */
function Payments() {
  const [bills, setBills] = useState([
    { id:'INV-2025-042', patient:'Arjun Kumar', phone:'+91 98765', amount:2800, paid:0, netPayable:840, status:'unpaid', appt:'Cardiology Consult', date:'Feb 20' },
    { id:'INV-2025-038', patient:'Priya Sharma', phone:'+91 87654', amount:3500, paid:1500, netPayable:2000, status:'partial', appt:'Lab Tests + CBC', date:'Feb 18' },
    { id:'INV-2025-021', patient:'Rajan Mehta', phone:'+91 76543', amount:1500, paid:1500, netPayable:0, status:'paid', appt:'Dermatology Consult', date:'Jan 15' },
    { id:'INV-2025-009', patient:'Sunita Roy', phone:'+91 65432', amount:1200, paid:1200, netPayable:0, status:'paid', appt:'Pharmacy — Medicines', date:'Jan 5' },
    { id:'INV-2025-004', patient:'Ahmed Khan', phone:'+91 54321', amount:800, paid:0, netPayable:800, status:'unpaid', appt:'General Medicine', date:'Dec 28' },
  ]);
  const [notifTarget, setNotifTarget] = useState(null);

  const sendPaymentNotif = (bill) => {
    toast.success(`💳 Payment reminder sent to ${bill.patient}!`);
    setNotifTarget(null);
  };

  const markPaid = (id) => {
    setBills(p => p.map(b => b.id===id ? {...b, status:'paid', paid:b.amount, netPayable:0} : b));
    toast.success('Marked as paid!');
  };

  const totalRev = bills.reduce((s,b) => s+b.amount,0);
  const totalPaid = bills.reduce((s,b) => s+(b.paid||0),0);
  const totalPending = totalRev - totalPaid;

  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{ marginBottom:0 }}>
          <h2>Payments</h2>
          <p>Manage invoices, notify patients and track collections</p>
        </div>
        <button className="btn btn-primary" onClick={() => { const rows=bills.map(b=>`<tr><td>${b.id}</td><td>${b.patient}</td><td>${b.appt}</td><td>${b.date}</td><td>₹${b.amount}</td><td>₹${b.netPayable}</td><td>${b.status}</td></tr>`).join(''); const html=`<html><head><title>Payments Export</title><style>table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:8px}th{background:#eef2ff}</style></head><body><h2>MediCare Plus — Payments Export</h2><p>Generated: ${new Date().toLocaleString()}</p><table><tr><th>Invoice</th><th>Patient</th><th>Service</th><th>Date</th><th>Total</th><th>Payable</th><th>Status</th></tr>${rows}</table></body></html>`; const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([html],{type:'text/html'})),download:'Payments-Export.html'}); document.body.appendChild(a);a.click();document.body.removeChild(a); toast.success('Payments exported!'); }}>📤 Export</button>
      </div>

      <div className="grid-4 mb-6">
        {[['💰','var(--indigo-50)','var(--indigo-600)',`₹${(totalRev/1000).toFixed(0)}K`,'Total Invoiced'],
          ['✅','var(--emerald-50,#ECFDF5)','var(--emerald-500)',`₹${(totalPaid/1000).toFixed(0)}K`,'Collected'],
          ['⏳','var(--amber-50)','var(--amber-600)',`₹${(totalPending/1000).toFixed(1)}K`,'Outstanding'],
          ['🧾','var(--rose-50)','var(--rose-500)',bills.filter(b=>b.status!=='paid').length,'Unpaid Bills'],
        ].map(([ic,bg,col,v,l]) => (
          <div className="stat-card" key={l}><div className="sc-icon" style={{ background:bg, color:col }}>{ic}</div><div className="sc-val">{v}</div><div className="sc-lbl">{l}</div></div>
        ))}
      </div>

      <div className="card">
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Invoice</th><th>Patient</th><th>Service</th><th>Date</th><th>Total</th><th>Net Payable</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {bills.map(b => (
                <tr key={b.id}>
                  <td style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'.74rem', color:'var(--warm-400)' }}>{b.id}</td>
                  <td><strong>{b.patient}</strong></td>
                  <td style={{ fontSize:'.82rem', maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{b.appt}</td>
                  <td style={{ fontSize:'.82rem' }}>{b.date}</td>
                  <td style={{ fontFamily:'IBM Plex Mono,monospace' }}>₹{b.amount.toLocaleString()}</td>
                  <td style={{ fontFamily:'IBM Plex Mono,monospace', fontWeight:700, color:b.netPayable>0?'var(--rose-500)':'var(--emerald-600)' }}>₹{b.netPayable.toLocaleString()}</td>
                  <td><span className={`badge ${b.status==='paid'?'badge-green':b.status==='partial'?'badge-amber':'badge-rose'}`} style={{ textTransform:'capitalize' }}>{b.status}</span></td>
                  <td>
                    <div style={{ display:'flex', gap:4 }}>
                      {b.status !== 'paid' && <>
                        <button className="btn btn-success btn-sm" onClick={() => markPaid(b.id)}>✓ Paid</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => setNotifTarget(b)}>🔔</button>
                      </>}
                      {b.status === 'paid' && <span className="badge badge-green">Settled ✓</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Notification Modal */}
      {notifTarget && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setNotifTarget(null)}>
          <div className="modal">
            <div className="modal-header"><div className="modal-title">💳 Payment Reminder</div><button className="modal-close" onClick={() => setNotifTarget(null)}>✕</button></div>
            <div className="modal-body">
              <div style={{ padding:'14px', background:'var(--amber-50)', border:'1.5px solid var(--amber-200)', borderRadius:10, marginBottom:16 }}>
                <div style={{ fontWeight:700 }}>{notifTarget.patient}</div>
                <div style={{ fontSize:'.8rem', color:'var(--warm-600)', marginTop:3 }}>Outstanding: <strong style={{ color:'var(--rose-500)' }}>₹{notifTarget.netPayable.toLocaleString()}</strong> — {notifTarget.id}</div>
              </div>
              <div style={{ padding:'12px 14px', background:'var(--indigo-50)', borderRadius:10, fontSize:'.84rem', color:'var(--indigo-700)', marginBottom:16 }}>
                📱 The following message will be sent to the patient's registered mobile and email.
              </div>
              <div style={{ padding:'14px', border:'1.5px solid var(--border)', borderRadius:10, background:'white', fontSize:'.84rem', lineHeight:1.6 }}>
                Dear <strong>{notifTarget.patient}</strong>, this is a reminder that you have a pending payment of <strong>₹{notifTarget.netPayable.toLocaleString()}</strong> for your visit ({notifTarget.appt} — {notifTarget.id}). Please log in to the patient portal to complete your payment. Thank you, MediCare Plus.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setNotifTarget(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => sendPaymentNotif(notifTarget)}>📤 Send Reminder</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════
   MANAGE USERS
══════════════════ */
function ManageUsers() {
  const { API } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  useEffect(() => { API.get('/admin/users').then(r => setUsers(r.data.data || [])).catch(() => {}).finally(() => setLoading(false)); }, []);
  const [viewUser, setViewUser] = useState(null);
  const [addUserModal, setAddUserModal] = useState(false);
  const [addForm, setAddForm] = useState({ name:'', email:'', phone:'', role:'patient', password:'' });
  const toggle = (id, isActive) => API.put(`/admin/users/${id}/status`, { isActive:!isActive }).then(() => { toast.success(`User ${isActive?'deactivated':'activated'}!`); setUsers(p => p.map(u => u._id===id ? {...u,isActive:!isActive} : u)); }).catch(() => toast.error('Failed'));
  const SAMPLE = [
    { _id:'u1', name:'Admin User', email:'admin@medicare.com', role:'admin', isActive:true, createdAt:'Jan 1, 2025', phone:'—' },
    { _id:'u2', name:'Dr. Rajesh Sharma', email:'rajesh@medicare.com', role:'doctor', isActive:true, createdAt:'Jan 5, 2025', phone:'+91 98765 43210' },
    { _id:'u3', name:'Arjun Kumar', email:'patient@medicare.com', role:'patient', isActive:true, createdAt:'Jan 10, 2025', phone:'+91 87654 32109' },
    { _id:'u4', name:'Dr. Priya Mehta', email:'priya@medicare.com', role:'doctor', isActive:true, createdAt:'Jan 8, 2025', phone:'+91 76543 21098' },
    { _id:'u5', name:'Test Patient', email:'test@email.com', role:'patient', isActive:false, createdAt:'Feb 1, 2025', phone:'—' },
  ];
  const display = (users.length>0?users:SAMPLE).filter(u => (roleFilter==='all'||u.role===roleFilter) && (!search||u.name?.toLowerCase().includes(search.toLowerCase())||u.email?.toLowerCase().includes(search.toLowerCase())));
  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{ marginBottom:0 }}><h2>Manage Users</h2><p>View and control all system accounts</p></div>
        <button className="btn btn-primary" onClick={() => setAddUserModal(true)}>+ Add User</button>
      </div>
      <div style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ display:'flex', gap:6 }}>
          {[['all','All'],['patient','Patients'],['doctor','Doctors'],['admin','Admins']].map(([v,l]) => (
            <button key={v} className={`filter-pill ${roleFilter===v?'active':''}`} onClick={() => setRoleFilter(v)}>{l}</button>
          ))}
        </div>
        <input className="form-control" style={{ width:230, marginLeft:'auto' }} placeholder="Search users…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="card"><div className="tbl-wrap"><table>
        <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Role</th><th>Phone</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {loading ? <tr><td colSpan={8} style={{ textAlign:'center', padding:28 }}><div className="spinner" style={{ margin:'auto' }} /></td></tr>
            : display.map((u,i) => (
              <tr key={u._id||i}>
                <td style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'.7rem', color:'var(--warm-400)' }}>#{String(i+1).padStart(3,'0')}</td>
                <td><div className="flex-center"><div className="avatar-sm" style={{ width:28, height:28, fontSize:10 }}>{(u.name||'U').slice(0,2).toUpperCase()}</div><div style={{ fontWeight:700, fontSize:'.87rem' }}>{u.name}</div></div></td>
                <td style={{ fontSize:'.81rem' }}>{u.email}</td>
                <td><span className={`badge ${u.role==='admin'?'badge-violet':u.role==='doctor'?'badge-indigo':'badge-teal'}`} style={{ textTransform:'capitalize' }}>{u.role}</span></td>
                <td style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'.74rem' }}>{u.phone||'—'}</td>
                <td style={{ fontSize:'.78rem' }}>{typeof u.createdAt==='string'?u.createdAt:new Date(u.createdAt).toLocaleDateString()}</td>
                <td><span className={`badge ${u.isActive!==false?'badge-green':'badge-rose'}`}>{u.isActive!==false?'Active':'Inactive'}</span></td>
                <td><div style={{ display:'flex', gap:4 }}>
                  <button className={`btn ${u.isActive!==false?'btn-danger':'btn-primary'} btn-sm`} onClick={() => toggle(u._id, u.isActive!==false)}>{u.isActive!==false?'Deactivate':'Activate'}</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setViewUser(u)}>View</button>
                </div></td>
              </tr>
            ))
          }
        </tbody>
      </table></div></div>
      {addUserModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setAddUserModal(false)}>
          <div className="modal" style={{maxWidth:460}}>
            <div className="modal-header"><div className="modal-title">👤 Add New User</div><button className="modal-close" onClick={() => setAddUserModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-grid-2">
                <div className="form-group"><label className="form-label">Full Name *</label><input className="form-control" value={addForm.name} onChange={e => setAddForm(p => ({...p,name:e.target.value}))} placeholder="Full name" /></div>
                <div className="form-group"><label className="form-label">Role</label>
                  <select className="form-control" value={addForm.role} onChange={e => setAddForm(p => ({...p,role:e.target.value}))}>
                    <option value="patient">Patient</option><option value="doctor">Doctor</option><option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label className="form-label">Email *</label><input type="email" className="form-control" value={addForm.email} onChange={e => setAddForm(p => ({...p,email:e.target.value}))} placeholder="email@example.com" /></div>
              <div className="form-grid-2">
                <div className="form-group"><label className="form-label">Phone</label><input className="form-control" value={addForm.phone} onChange={e => setAddForm(p => ({...p,phone:e.target.value}))} placeholder="+91 XXXXX XXXXX" /></div>
                <div className="form-group"><label className="form-label">Password *</label><input type="password" className="form-control" value={addForm.password} onChange={e => setAddForm(p => ({...p,password:e.target.value}))} placeholder="Minimum 8 characters" /></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setAddUserModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => {
                if (!addForm.name || !addForm.email || !addForm.password) { toast.error('Fill required fields'); return; }
                toast.success(`User ${addForm.name} created!`);
                setUsers(prev => [...prev, { _id:'new'+Date.now(), ...addForm, isActive:true, createdAt:new Date() }]);
                setAddUserModal(false); setAddForm({ name:'', email:'', phone:'', role:'patient', password:'' });
              }}>➕ Create User</button>
            </div>
          </div>
        </div>
      )}

      {viewUser && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setViewUser(null)}>
          <div className="modal" style={{maxWidth:440}}>
            <div className="modal-header"><div className="modal-title">👤 User Details</div><button className="modal-close" onClick={() => setViewUser(null)}>✕</button></div>
            <div className="modal-body">
              <div style={{display:'flex',gap:14,padding:'14px',background:'var(--indigo-50)',border:'1.5px solid var(--indigo-100)',borderRadius:12,marginBottom:16}}>
                <div className="avatar-sm" style={{width:52,height:52,fontSize:18,flexShrink:0}}>{(viewUser.name||'U').slice(0,2).toUpperCase()}</div>
                <div>
                  <div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.1rem',fontStyle:'italic'}}>{viewUser.name}</div>
                  <div style={{fontSize:'.8rem',color:'var(--warm-400)',marginTop:2}}>{viewUser.email}</div>
                  <div style={{marginTop:6}}><span className={`badge ${viewUser.role==='admin'?'badge-violet':viewUser.role==='doctor'?'badge-indigo':'badge-teal'}`} style={{textTransform:'capitalize'}}>{viewUser.role}</span></div>
                </div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                {[['Phone',viewUser.phone||'—'],['Status',viewUser.isActive!==false?'Active':'Inactive'],['Joined',typeof viewUser.createdAt==='string'?viewUser.createdAt:new Date(viewUser.createdAt).toLocaleDateString()],['ID','#'+String(viewUser._id||'').slice(-6).toUpperCase()]].map(([k,v])=>(
                  <div key={k} style={{background:'var(--bg)',padding:'10px 13px',borderRadius:9,border:'1px solid var(--border)'}}>
                    <div style={{fontSize:'.64rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--warm-400)',marginBottom:3}}>{k}</div>
                    <strong style={{fontSize:'.85rem'}}>{v}</strong>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setViewUser(null)}>Close</button>
              <button className={`btn ${viewUser.isActive!==false?'btn-danger':'btn-primary'} btn-sm`} onClick={() => { toggle(viewUser._id, viewUser.isActive!==false); setViewUser(null); }}>{viewUser.isActive!==false?'Deactivate':'Activate'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════
   MANAGE DOCTORS
══════════════════ */
function ManageDoctors() {
  const { API } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { API.get('/doctors').then(r => setDoctors(r.data.data || [])).catch(() => {}).finally(() => setLoading(false)); }, []);
  const [viewDoc, setViewDoc] = useState(null);
  const [inviteModal, setInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const verify = (id, isVerified) => API.put(`/admin/doctors/${id}/verify`, { isVerified:!isVerified }).then(() => { toast.success(`Doctor ${isVerified?'un-verified':'verified'}!`); setDoctors(p => p.map(d => d._id===id?{...d,isVerified:!isVerified}:d)); }).catch(() => toast.error('Failed'));
  const SAMPLE = [
    { _id:'d1', user:{ name:'Dr. Rajesh Sharma', email:'rajesh@medicare.com' }, specialization:'Cardiology', experience:18, rating:4.9, totalPatients:4200, isVerified:true, isAvailable:true },
    { _id:'d2', user:{ name:'Dr. Priya Mehta', email:'priya@medicare.com' }, specialization:'Neurology', experience:12, rating:4.8, totalPatients:3100, isVerified:true, isAvailable:true },
    { _id:'d3', user:{ name:'Dr. Sunita Gupta', email:'sunita@medicare.com' }, specialization:'Dermatology', experience:9, rating:4.7, totalPatients:2800, isVerified:true, isAvailable:false },
    { _id:'d4', user:{ name:'Dr. Ahmed Khan', email:'ahmed@medicare.com' }, specialization:'General Medicine', experience:14, rating:4.6, totalPatients:5200, isVerified:false, isAvailable:true },
  ];
  const display = loading ? [] : (doctors.length>0?doctors:SAMPLE);
  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{ marginBottom:0 }}><h2>Manage Doctors</h2><p>Verify credentials and manage doctor profiles</p></div>
        <button className="btn btn-primary" onClick={() => setInviteModal(true)}>+ Invite Doctor</button>
      </div>
      <div className="card"><div className="tbl-wrap"><table>
        <thead><tr><th>Doctor</th><th>Specialization</th><th>Experience</th><th>Rating</th><th>Patients</th><th>Verified</th><th>Available</th><th>Actions</th></tr></thead>
        <tbody>
          {loading ? <tr><td colSpan={8} style={{ textAlign:'center', padding:28 }}><div className="spinner" style={{ margin:'auto' }} /></td></tr>
            : display.map((d,i) => (
              <tr key={d._id||i}>
                <td><div className="flex-center"><div className="avatar-sm" style={{ width:30, height:30, fontSize:10 }}>{(d.user?.name||'Dr').slice(3,5).toUpperCase()}</div><div><div style={{ fontWeight:700, fontSize:'.87rem' }}>{d.user?.name||'Doctor'}</div><div style={{ fontSize:'.71rem', color:'var(--warm-400)' }}>{d.user?.email}</div></div></div></td>
                <td><span className="badge badge-indigo">{d.specialization}</span></td>
                <td style={{ fontSize:'.82rem' }}>{d.experience} yrs</td>
                <td><span style={{ fontWeight:700, color:'var(--amber-500)', fontFamily:'IBM Plex Mono,monospace' }}>★ {d.rating}</span></td>
                <td style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'.82rem' }}>{d.totalPatients?.toLocaleString()}</td>
                <td><span className={`badge ${d.isVerified?'badge-green':'badge-amber'}`}>{d.isVerified?'✓ Verified':'Pending'}</span></td>
                <td><span className={`badge ${d.isAvailable?'badge-green':'badge-rose'}`}>{d.isAvailable?'Yes':'No'}</span></td>
                <td><div style={{ display:'flex', gap:4 }}>
                  <button className={`btn ${d.isVerified?'btn-ghost':'btn-primary'} btn-sm`} onClick={() => verify(d._id, d.isVerified)}>{d.isVerified?'Unverify':'✓ Verify'}</button>
                  <button className="btn btn-outline btn-sm" onClick={() => setViewDoc(d)}>View</button>
                </div></td>
              </tr>
            ))
          }
        </tbody>
      </table></div></div>
      {inviteModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setInviteModal(false)}>
          <div className="modal" style={{maxWidth:420}}>
            <div className="modal-header"><div className="modal-title">📨 Invite Doctor</div><button className="modal-close" onClick={() => setInviteModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group"><label className="form-label">Doctor Email *</label>
                <input type="email" className="form-control" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="doctor@hospital.com" />
              </div>
              <div style={{padding:'12px 14px',background:'var(--indigo-50)',border:'1px solid var(--indigo-100)',borderRadius:10,fontSize:'.82rem',color:'var(--indigo-700)'}}>
                📧 The doctor will receive an email with instructions to create their account and complete their profile.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setInviteModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => {
                if (!inviteEmail.includes('@')) { toast.error('Enter valid email'); return; }
                toast.success(`Invitation sent to ${inviteEmail}!`);
                setInviteModal(false); setInviteEmail('');
              }}>📨 Send Invite</button>
            </div>
          </div>
        </div>
      )}

      {viewDoc && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setViewDoc(null)}>
          <div className="modal" style={{maxWidth:480}}>
            <div className="modal-header"><div className="modal-title">👨‍⚕️ Doctor Details</div><button className="modal-close" onClick={() => setViewDoc(null)}>✕</button></div>
            <div className="modal-body">
              <div style={{display:'flex',gap:14,padding:'14px',background:'linear-gradient(135deg,var(--indigo-50),#fff)',border:'1.5px solid var(--indigo-100)',borderRadius:12,marginBottom:16}}>
                <div className="avatar-sm" style={{width:54,height:54,fontSize:18,flexShrink:0}}>{(viewDoc.user?.name||'Dr').slice(3,5).toUpperCase()}</div>
                <div style={{flex:1}}>
                  <div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.1rem',fontStyle:'italic'}}>{viewDoc.user?.name}</div>
                  <div style={{fontSize:'.8rem',color:'var(--indigo-600)',fontWeight:600}}>{viewDoc.specialization}</div>
                  <div style={{fontSize:'.75rem',color:'var(--warm-400)',marginTop:2}}>{viewDoc.user?.email}</div>
                </div>
                <div style={{display:'flex',flexDirection:'column',gap:5}}>
                  <span className={`badge ${viewDoc.isVerified?'badge-green':'badge-amber'}`}>{viewDoc.isVerified?'✓ Verified':'Pending'}</span>
                  <span className={`badge ${viewDoc.isAvailable?'badge-indigo':'badge-rose'}`}>{viewDoc.isAvailable?'Available':'Unavailable'}</span>
                </div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                {[['Experience',`${viewDoc.experience||0} years`],['Rating',`★ ${viewDoc.rating||0}`],['Total Patients',(viewDoc.totalPatients||0).toLocaleString()],['Consultation Fee',`₹${viewDoc.consultationFee||500}`]].map(([k,v])=>(
                  <div key={k} style={{background:'var(--bg)',padding:'10px 13px',borderRadius:9,border:'1px solid var(--border)'}}>
                    <div style={{fontSize:'.64rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--warm-400)',marginBottom:3}}>{k}</div>
                    <strong style={{fontSize:'.85rem'}}>{v}</strong>
                  </div>
                ))}
              </div>
              {viewDoc.bio && <div style={{marginTop:12,padding:'11px 14px',background:'var(--indigo-50)',borderRadius:10,fontSize:'.85rem',color:'var(--slate-700)'}}>
                <strong style={{display:'block',marginBottom:4,fontSize:'.72rem',textTransform:'uppercase',letterSpacing:'.08em',color:'var(--indigo-600)'}}>About</strong>
                {viewDoc.bio}
              </div>}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setViewDoc(null)}>Close</button>
              <button className={`btn ${viewDoc.isVerified?'btn-ghost':'btn-primary'} btn-sm`} onClick={() => { verify(viewDoc._id, viewDoc.isVerified); setViewDoc(null); }}>{viewDoc.isVerified?'Unverify':'✓ Verify'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════
   LAB ORDERS (Admin manages and sends to doctor)
══════════════════ */
function AdminLabOrders() {
  const [orders, setOrders] = useState([
    { id:'LAB-007', patient:'Arjun Kumar', doctor:'Dr. R. Sharma', tests:['CBC','Lipid Profile'], requested:'Feb 22, 2025', status:'pending_review', result:null },
    { id:'LAB-008', patient:'Priya Sharma', doctor:'Dr. P. Mehta', tests:['MRI Brain','Thyroid'], requested:'Feb 23, 2025', status:'sent_to_doctor', result:null },
    { id:'LAB-009', patient:'Rajan Mehta', doctor:'Dr. A. Khan', tests:['HbA1c','Blood Sugar'], requested:'Feb 24, 2025', status:'completed', result:'Normal' },
    { id:'LAB-010', patient:'Sunita Roy', doctor:'Dr. S. Gupta', tests:['Urine Analysis'], requested:'Feb 24, 2025', status:'pending_review', result:null },
  ]);
  const [sendModal, setSendModal] = useState(null);
  const [resultNote, setResultNote] = useState('');

  const approveAndSend = (order) => {
    setOrders(p => p.map(o => o.id===order.id ? {...o, status:'sent_to_doctor'} : o));
    toast.success(`Lab order ${order.id} sent to ${order.doctor}!`);
    setSendModal(null); setResultNote('');
  };

  const STATUS_COLOR = { pending_review:'badge-amber', sent_to_doctor:'badge-indigo', completed:'badge-green' };
  const STATUS_LABEL = { pending_review:'Pending Review', sent_to_doctor:'Sent to Doctor', completed:'Completed' };

  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{ marginBottom:0 }}><h2>Lab Orders</h2><p>Review requests and dispatch lab reports to doctors</p></div>
      </div>

      <div style={{ padding:'12px 16px', background:'var(--amber-50)', border:'1.5px solid var(--amber-200)', borderRadius:12, marginBottom:18, display:'flex', gap:10, alignItems:'center' }}>
        <span style={{ fontSize:20 }}>⚠️</span>
        <div>
          <div style={{ fontWeight:700, fontSize:'.88rem', color:'var(--amber-700)' }}>{orders.filter(o=>o.status==='pending_review').length} lab orders awaiting review</div>
          <div style={{ fontSize:'.78rem', color:'var(--amber-600)' }}>Review and dispatch to respective doctors promptly.</div>
        </div>
      </div>

      <div className="card"><div className="tbl-wrap"><table>
        <thead><tr><th>Order ID</th><th>Patient</th><th>Doctor</th><th>Tests</th><th>Requested</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.id}>
              <td style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'.74rem', color:'var(--warm-400)' }}>{o.id}</td>
              <td><strong>{o.patient}</strong></td>
              <td style={{ fontSize:'.83rem' }}>{o.doctor}</td>
              <td><div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>{o.tests.map(t => <span key={t} className="badge badge-blue" style={{ fontSize:'.62rem' }}>{t}</span>)}</div></td>
              <td style={{ fontSize:'.81rem' }}>{o.requested}</td>
              <td><span className={`badge ${STATUS_COLOR[o.status]}`}>{STATUS_LABEL[o.status]}</span></td>
              <td>
                <div style={{ display:'flex', gap:4 }}>
                  {o.status==='pending_review' && <button className="btn btn-primary btn-sm" onClick={() => setSendModal(o)}>📤 Review & Send</button>}
                  {o.status==='sent_to_doctor' && <span className="badge badge-indigo">Dispatched ✓</span>}
                  {o.status==='completed' && <span className="badge badge-green">Done ✓</span>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table></div></div>

      {/* Send to Doctor Modal */}
      {sendModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setSendModal(null)}>
          <div className="modal">
            <div className="modal-header"><div className="modal-title">📤 Review & Send Lab Order</div><button className="modal-close" onClick={() => setSendModal(null)}>✕</button></div>
            <div className="modal-body">
              <div style={{ padding:'12px 14px', background:'var(--indigo-50)', border:'1.5px solid var(--indigo-100)', borderRadius:10, marginBottom:16 }}>
                <div style={{ fontWeight:700 }}>{sendModal.id} — {sendModal.patient}</div>
                <div style={{ fontSize:'.8rem', color:'var(--warm-400)', marginTop:3 }}>Will be sent to: <strong>{sendModal.doctor}</strong></div>
                <div style={{ display:'flex', gap:6, marginTop:8 }}>{sendModal.tests.map(t => <span key={t} className="badge badge-blue">{t}</span>)}</div>
              </div>
              <div className="form-group">
                <label className="form-label">Admin Notes (optional)</label>
                <textarea className="form-control" rows={3} value={resultNote} onChange={e => setResultNote(e.target.value)} placeholder="Add notes for the doctor before dispatching…" />
              </div>
              <div style={{ padding:'10px 14px', background:'var(--emerald-50,#ECFDF5)', border:'1px solid var(--emerald-100)', borderRadius:8, fontSize:'.8rem', color:'var(--emerald-700)' }}>
                ✅ The doctor will be able to view and forward this to the patient.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setSendModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => approveAndSend(sendModal)}>📤 Send to Doctor</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════
   MEDICINE ORDERS
══════════════════ */
function MedicineOrders() {
  const [orders, setOrders] = useState([
    { id:'MED-045', patient:'Arjun Kumar', items:['Metformin 500mg ×30','Atorvastatin 10mg ×30'], total:620, status:'pending_approval', requested:'Feb 24' },
    { id:'MED-046', patient:'Priya Sharma', items:['Propranolol 40mg ×60'], total:280, status:'approved_dispatch', requested:'Feb 24' },
    { id:'MED-047', patient:'Rajan Mehta', items:['Omeprazole 20mg ×30','Vitamin D3 ×60'], total:180, status:'delivered', requested:'Feb 22' },
  ]);

  const STATUS_COLOR = { pending_approval:'badge-amber', approved_dispatch:'badge-indigo', delivered:'badge-green' };
  const STATUS_LABEL = { pending_approval:'Pending Approval', approved_dispatch:'Dispatched', delivered:'Delivered' };

  const approve = (id) => {
    setOrders(p => p.map(o => o.id===id ? {...o, status:'approved_dispatch'} : o));
    toast.success('Order approved and dispatched to patient!');
  };

  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{ marginBottom:0 }}><h2>Medicine Orders</h2><p>Approve patient medicine orders and manage dispatch</p></div>
      </div>
      <div className="grid-4 mb-6">
        {[['📦','var(--amber-50)','var(--amber-600)',orders.filter(o=>o.status==='pending_approval').length,'Pending Approval'],
          ['🚚','var(--indigo-50)','var(--indigo-600)',orders.filter(o=>o.status==='approved_dispatch').length,'In Transit'],
          ['✅','var(--emerald-50,#ECFDF5)','var(--emerald-500)',orders.filter(o=>o.status==='delivered').length,'Delivered'],
          ['💊','var(--rose-50)','var(--rose-500)',orders.reduce((s,o)=>s+o.items.length,0),'Total Items'],
        ].map(([ic,bg,col,v,l]) => (
          <div className="stat-card" key={l}><div className="sc-icon" style={{ background:bg, color:col }}>{ic}</div><div className="sc-val">{v}</div><div className="sc-lbl">{l}</div></div>
        ))}
      </div>
      <div className="card"><div className="tbl-wrap"><table>
        <thead><tr><th>Order ID</th><th>Patient</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.id}>
              <td style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'.74rem', color:'var(--warm-400)' }}>{o.id}</td>
              <td><strong>{o.patient}</strong></td>
              <td style={{ fontSize:'.8rem' }}>{o.items.join(', ')}</td>
              <td style={{ fontFamily:'IBM Plex Mono,monospace', fontWeight:600 }}>₹{o.total}</td>
              <td style={{ fontSize:'.82rem' }}>{o.requested}</td>
              <td><span className={`badge ${STATUS_COLOR[o.status]}`}>{STATUS_LABEL[o.status]}</span></td>
              <td>
                {o.status==='pending_approval' && <button className="btn btn-primary btn-sm" onClick={() => approve(o.id)}>✓ Approve & Send</button>}
                {o.status==='approved_dispatch' && <span className="badge badge-indigo">Dispatched ✓</span>}
                {o.status==='delivered' && <span className="badge badge-green">Delivered ✓</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table></div></div>
    </div>
  );
}

/* ══════════════════
   BILLING OVERVIEW
══════════════════ */
function BillingOverview() {
  const [viewBill, setViewBill] = useState(null);
  const bills = [
    { invoice:'INV-2025-042', patient:'Arjun Kumar', amount:2800, netPayable:840, status:'unpaid', date:'Feb 20' },
    { invoice:'INV-2025-038', patient:'Priya Sharma', amount:3500, netPayable:2000, status:'partial', date:'Feb 18' },
    { invoice:'INV-2025-021', patient:'Rajan Mehta', amount:1500, netPayable:0, status:'paid', date:'Jan 15' },
    { invoice:'INV-2025-009', patient:'Sunita Roy', amount:1200, netPayable:0, status:'paid', date:'Jan 5' },
    { invoice:'INV-2025-004', patient:'Ahmed Khan', amount:800, netPayable:800, status:'unpaid', date:'Dec 28' },
  ];
  const totalRev = 340000, totalPaid = 285000, totalPending = 55000;
  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{ marginBottom:0 }}><h2>Billing Overview</h2></div>
        <button className="btn btn-primary" onClick={() => toast.success('Exporting invoices…')}>📤 Export</button>
      </div>
      <div className="grid-4 mb-6">
        {[['💰','var(--indigo-50)','var(--indigo-600)',`₹${(totalRev/1000).toFixed(0)}K`,'Total Revenue'],
          ['✅','var(--emerald-50,#ECFDF5)','var(--emerald-500)',`₹${(totalPaid/1000).toFixed(0)}K`,'Collected'],
          ['⏳','var(--amber-50)','var(--amber-600)',`₹${(totalPending/1000).toFixed(0)}K`,'Pending'],
          ['🛡️','var(--sky-50)','var(--sky-500)','₹48K','Insurance'],
        ].map(([ic,bg,col,v,l]) => (
          <div className="stat-card" key={l}><div className="sc-icon" style={{ background:bg, color:col }}>{ic}</div><div className="sc-val">{v}</div><div className="sc-lbl">{l}</div></div>
        ))}
      </div>
      <div className="card"><div className="tbl-wrap"><table>
        <thead><tr><th>Invoice</th><th>Patient</th><th>Date</th><th>Total</th><th>Net Payable</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {bills.map(b => (
            <tr key={b.invoice}>
              <td style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'.74rem', color:'var(--warm-400)' }}>{b.invoice}</td>
              <td><strong>{b.patient}</strong></td>
              <td style={{ fontSize:'.82rem' }}>{b.date}</td>
              <td>₹{b.amount.toLocaleString()}</td>
              <td style={{ fontWeight:700, color:b.netPayable>0?'var(--rose-500)':'var(--emerald-600)', fontFamily:'IBM Plex Mono,monospace' }}>₹{b.netPayable.toLocaleString()}</td>
              <td><span className={`badge ${b.status==='paid'?'badge-green':b.status==='partial'?'badge-amber':'badge-rose'}`} style={{ textTransform:'capitalize' }}>{b.status}</span></td>
              <td><button className="btn btn-ghost btn-sm" onClick={() => setViewBill(b)}>View</button></td>
            </tr>
          ))}
        </tbody>
      </table></div></div>
      {viewBill && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setViewBill(null)}>
          <div className="modal" style={{maxWidth:440}}>
            <div className="modal-header"><div className="modal-title">🧾 Invoice Details</div><button className="modal-close" onClick={() => setViewBill(null)}>✕</button></div>
            <div className="modal-body">
              <div style={{padding:'14px',background:'var(--indigo-50)',border:'1.5px solid var(--indigo-100)',borderRadius:12,marginBottom:16}}>
                <div style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'.76rem',color:'var(--warm-400)',marginBottom:4}}>{viewBill.invoice}</div>
                <div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.1rem',fontStyle:'italic'}}>{viewBill.patient}</div>
                <div style={{fontSize:'.8rem',color:'var(--warm-400)',marginTop:2}}>Date: {viewBill.date}</div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14}}>
                {[['Total Amount',`₹${viewBill.amount.toLocaleString()}`],['Net Payable',`₹${viewBill.netPayable.toLocaleString()}`],['Status',viewBill.status]].map(([k,v])=>(
                  <div key={k} style={{background:'var(--bg)',padding:'10px 13px',borderRadius:9,border:'1px solid var(--border)'}}>
                    <div style={{fontSize:'.64rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--warm-400)',marginBottom:3}}>{k}</div>
                    <strong style={{fontSize:'.85rem',textTransform:'capitalize'}}>{v}</strong>
                  </div>
                ))}
              </div>
              <div style={{padding:'11px 14px',background:'var(--amber-50)',border:'1px solid var(--amber-200)',borderRadius:10,fontSize:'.84rem',color:'var(--amber-700)'}}>
                {viewBill.status==='paid'?'✅ Payment received in full.':viewBill.netPayable>0?`⚠️ Outstanding: ₹${viewBill.netPayable.toLocaleString()} — awaiting payment.`:'ℹ️ Partial payment received.'}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setViewBill(null)}>Close</button>
              <button className="btn btn-outline" onClick={() => { const html=`<html><body style="font-family:sans-serif;padding:40px"><h2>MediCare Plus Invoice</h2><hr/><p><strong>Invoice:</strong> ${viewBill.invoice}</p><p><strong>Patient:</strong> ${viewBill.patient}</p><p><strong>Date:</strong> ${viewBill.date}</p><p><strong>Total:</strong> ₹${viewBill.amount.toLocaleString()}</p><p><strong>Net Payable:</strong> ₹${viewBill.netPayable.toLocaleString()}</p><p><strong>Status:</strong> ${viewBill.status}</p></body></html>`; const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([html],{type:'text/html'})),download:`${viewBill.invoice}.html`}); document.body.appendChild(a);a.click();document.body.removeChild(a); toast.success('Invoice downloaded!'); setViewBill(null); }}>⬇ Download</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════
   REPORTS
══════════════════ */
function Reports() {
  const barData = [42,58,51,67,74,88,72,91,68,83,77,95];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const maxV = Math.max(...barData);
  const generateReport = (type) => {
    const html = `<!DOCTYPE html><html><head><title>${type} Report</title><style>body{font-family:DM Sans,sans-serif;padding:40px;max-width:800px;margin:auto;color:#1c1510}h1{color:#4f46e5}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #e8e2d9;padding:10px;text-align:left}th{background:#eef2ff}</style></head><body><h1>MediCare Plus — ${type}</h1><p>Generated: ${new Date().toLocaleString()}</p><hr/><h3>Summary</h3><table><tr><th>Metric</th><th>Value</th></tr><tr><td>Total Patients</td><td>124</td></tr><tr><td>Total Doctors</td><td>9</td></tr><tr><td>Total Appointments</td><td>312</td></tr><tr><td>Monthly Revenue</td><td>₹3,40,000</td></tr></table></body></html>`;
    const a = Object.assign(document.createElement('a'), { href:URL.createObjectURL(new Blob([html],{type:'text/html'})), download:`${type.replace(/ /g,'-')}-Report.html` });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    toast.success(`${type} downloaded!`);
  };
  return (
    <div className="page">
      <div className="page-header mb-6"><h2>Reports & Analytics</h2></div>
      <div className="grid-2 mb-6">
        <div className="card">
          <div className="card-header"><div className="card-title">Annual Patient Trend</div></div>
          <div className="card-body">
            <div style={{ display:'flex', alignItems:'flex-end', gap:8, height:150 }}>
              {barData.map((v,i) => (
                <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:3 }}>
                  <div className="chart-bar" style={{ width:'100%', height:`${(v/maxV)*120}px`, background:`linear-gradient(180deg,var(--indigo-400),var(--indigo-700))`, opacity:i>1?0.55:1 }} />
                  <div style={{ fontSize:'.6rem', color:'var(--warm-400)' }}>{months[i]}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">Quick Reports</div></div>
          <div className="card-body" style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {[['📊','Monthly Summary','Performance overview'],['👥','Patient Admissions','Registrations & admissions'],['💰','Revenue & Billing','Financial overview'],['👨‍⚕️','Doctor Performance','Appointment completion'],['💊','Prescription Analytics','Medicine patterns']].map(([ic,title,desc]) => (
              <div key={title} style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 13px', background:'var(--bg)', border:'1.5px solid var(--border)', borderRadius:10, cursor:'pointer', transition:'all .15s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor='var(--indigo-300)'; e.currentTarget.style.background='var(--indigo-50)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.background='var(--bg)'; }}
                onClick={() => generateReport(title)}>
                <span style={{ fontSize:20 }}>{ic}</span>
                <div style={{ flex:1 }}><div style={{ fontWeight:700, fontSize:'.87rem' }}>{title}</div><div style={{ fontSize:'.73rem', color:'var(--warm-400)' }}>{desc}</div></div>
                <span style={{ color:'var(--indigo-500)', fontWeight:700 }}>⬇</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════
   SETTINGS
══════════════════ */
function AdminSettings() {
  const [settings, setSettings] = useState({ hospitalName:'MediCare Plus', email:'admin@medicare.com', phone:'011-2345-6789', address:'New Delhi, India', appointmentSlotDuration:30, maxPatientsPerDay:50, enableEmailNotifications:true, enableSMSNotifications:false, maintenanceMode:false });
  const save = () => toast.success('Settings saved!');
  return (
    <div className="page">
      <div className="page-header mb-6"><h2>System Settings</h2></div>
      <div className="grid-2">
        <div className="card">
          <div className="card-header"><div className="card-title">Hospital Information</div></div>
          <div className="card-body">
            {[['Hospital Name','hospitalName','text'],['Contact Email','email','email'],['Phone Number','phone','tel'],['Address','address','text']].map(([l,k,t]) => (
              <div className="form-group" key={k}>
                <label className="form-label">{l}</label>
                <input type={t} className="form-control" value={settings[k]} onChange={e => setSettings(p => ({...p,[k]:e.target.value}))} />
              </div>
            ))}
          </div>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
          <div className="card">
            <div className="card-header"><div className="card-title">Appointment Settings</div></div>
            <div className="card-body">
              <div className="form-group"><label className="form-label">Slot Duration (minutes)</label>
                <select className="form-control" value={settings.appointmentSlotDuration} onChange={e => setSettings(p => ({...p,appointmentSlotDuration:+e.target.value}))}>
                  {[15,20,30,45,60].map(v => <option key={v} value={v}>{v} min</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Max Patients Per Day</label>
                <input type="number" className="form-control" value={settings.maxPatientsPerDay} onChange={e => setSettings(p => ({...p,maxPatientsPerDay:+e.target.value}))} />
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">Notifications & System</div></div>
            <div className="card-body">
              {[['enableEmailNotifications','Email Notifications'],['enableSMSNotifications','SMS Notifications'],['maintenanceMode','Maintenance Mode']].map(([k,l]) => (
                <div key={k} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
                  <span style={{ fontWeight:600, fontSize:'.87rem' }}>{l}</span>
                  <div style={{ width:44, height:24, borderRadius:12, background:settings[k]?'var(--indigo-500)':'var(--border)', cursor:'pointer', transition:'background .2s', position:'relative' }} onClick={() => setSettings(p => ({...p,[k]:!p[k]}))}>
                    <div style={{ width:20, height:20, borderRadius:'50%', background:'white', position:'absolute', top:2, left:settings[k]?22:2, transition:'left .2s' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div style={{ marginTop:20, display:'flex', justifyContent:'flex-end' }}>
        <button className="btn btn-primary" onClick={save}>💾 Save Settings</button>
      </div>
    </div>
  );
}

export default function AdminApp() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="app-layout">
      <Sidebar navItems={ADMIN_NAV} basePath="/admin" collapsed={collapsed} onToggle={() => setCollapsed(v => !v)} />
      <div className="main-wrapper">
        <DarkVeil className="app-bg" />
        <Topbar title="Admin Panel" />
        <div className="page-content">
          <Routes>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard"       element={<AdminDashboard />} />
            <Route path="appointments"    element={<AllAppointments />} />
            <Route path="payments"        element={<Payments />} />
            <Route path="users"           element={<ManageUsers />} />
            <Route path="doctors"         element={<ManageDoctors />} />
            <Route path="lab-orders"      element={<AdminLabOrders />} />
            <Route path="medicine-orders" element={<MedicineOrders />} />
            <Route path="billing"         element={<BillingOverview />} />
            <Route path="reports"         element={<Reports />} />
            <Route path="settings"        element={<AdminSettings />} />
            <Route path="*"               element={<Navigate to="/admin/dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
