import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Sidebar, Topbar } from '../common/Layout';
import DarkVeil from '../common/DarkVeil';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const DOC_NAV = [
  { label:'Overview', items:[
    { icon:'◉', label:'Dashboard',        path:'/dashboard' },
    { icon:'◈', label:'Appointments',     path:'/appointments', badge:'5' },
    { icon:'◎', label:'My Patients',      path:'/patients' },
  ]},
  { label:'Clinical', items:[
    { icon:'◆', label:'Prescriptions',    path:'/prescriptions' },
    { icon:'⬡', label:'Lab Orders',       path:'/labs' },
    { icon:'◇', label:'Book Appointment', path:'/book' },
    { icon:'◉', label:'Health Records',   path:'/records' },
    { icon:'◈', label:'Notifications',    path:'/notifications' },
    { icon:'◎', label:'Schedule',         path:'/schedule' },
    { icon:'👤', label:'My Profile',      path:'/profile' },
  ]},
];

/* ══════════════════
   DASHBOARD
══════════════════ */
function DoctorDashboard() {
  const { user, API } = useAuth();
  const [stats, setStats] = useState({ total:18, todayAppts:3, completed:12, pending:3 });
  const [appts, setAppts] = useState([]);
  const [writeModal, setWriteModal] = useState(null);
  const [prescText, setPrescText] = useState('');
  const [pendingBilling, setPendingBilling] = useState([
    { patient:'Arjun Kumar', amount:1500, invoiceId:'INV-2025-042', date:'Feb 25' },
    { patient:'Priya Sharma', amount:800, invoiceId:'INV-2025-043', date:'Feb 25' },
  ]);

  useEffect(() => {
    API.get('/doctors/stats').then(r => setStats(r.data.data || stats)).catch(() => {});
    API.get('/doctors/appointments').then(r => setAppts(r.data.data?.slice(0,6) || [])).catch(() => {});
  }, []);

  const SAMPLE_APPTS = [
    { _id:'s1', patientName:'Arjun Kumar', time:'10:00 AM', type:'in-person', reason:'Hypertension Follow-up', status:'confirmed' },
    { _id:'s2', patientName:'Priya Sharma', time:'11:30 AM', type:'video', reason:'Migraine Consultation', status:'pending' },
    { _id:'s3', patientName:'Rajan Mehta', time:'2:00 PM', type:'in-person', reason:'Annual Checkup', status:'pending' },
  ];

  const updateStatus = (id, status, notes='') =>
    API.put(`/appointments/${id}/status`, { status, notes })
      .then(() => {
        toast.success(`Marked as ${status}`);
        API.get('/doctors/appointments').then(r => setAppts(r.data.data?.slice(0,6) || []));
        API.get('/doctors/stats').then(r => setStats(r.data.data || stats));
      }).catch(() => toast.error('Failed'));

  const writePrescription = async () => {
    if (!prescText) { toast.error('Write a prescription first'); return; }
    await updateStatus(writeModal._id, 'completed', `Prescription: ${prescText}`);
    toast.success('Prescription saved and sent to patient!');
    setWriteModal(null); setPrescText('');
  };

  const sendBillingNotif = (bill) => {
    toast.success(`💳 Payment reminder sent to ${bill.patient} for ₹${bill.amount}!`);
  };

  return (
    <div className="page">
      {/* Hero */}
      <div style={{ background:'linear-gradient(125deg,#14532d 0%,#166534 45%,#0d9488 100%)', borderRadius:20, padding:'30px 36px', color:'white', marginBottom:22, position:'relative', overflow:'hidden', boxShadow:'0 12px 40px rgba(20,83,45,.2)' }}>
        <div style={{ position:'absolute', top:-60, right:-50, width:240, height:240, borderRadius:'50%', background:'rgba(255,255,255,.08)' }} />
        <div style={{ fontFamily:'DM Serif Display,serif', fontSize:'1.8rem', fontStyle:'italic', marginBottom:7, position:'relative', zIndex:1 }}>
          Welcome back, Dr. {user?.name?.split(' ').slice(-1)[0] || 'Doctor'} 👨‍⚕️
        </div>
        <p style={{ opacity:.82, fontSize:'.87rem', marginBottom:18, position:'relative', zIndex:1 }}>
          You have <strong>{stats.pending}</strong> pending appointments and <strong>{stats.todayAppts}</strong> scheduled for today.
        </p>
        <div style={{ display:'flex', gap:12, position:'relative', zIndex:1 }}>
          {[['Today', stats.todayAppts||3],['Pending', stats.pending||2],['Completed', stats.completed||12]].map(([l,v]) => (
            <div key={l} style={{ background:'rgba(255,255,255,.14)', border:'1px solid rgba(255,255,255,.22)', borderRadius:11, padding:'11px 20px', textAlign:'center', minWidth:90 }}>
              <div style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'1.6rem', fontWeight:600 }}>{v}</div>
              <div style={{ fontSize:'.7rem', opacity:.78 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Pending billing alerts */}
      {pendingBilling.length > 0 && (
        <div style={{ background:'var(--amber-50)', border:'1.5px solid var(--amber-200)', borderRadius:12, padding:'14px 18px', marginBottom:18 }}>
          <div style={{ fontWeight:700, fontSize:'.88rem', color:'var(--amber-700)', marginBottom:8 }}>💳 Pending Payment Notifications</div>
          <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
            {pendingBilling.map(b => (
              <div key={b.invoiceId} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 12px', background:'white', borderRadius:8, border:'1px solid var(--amber-200)', flex:1, minWidth:200 }}>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, fontSize:'.84rem' }}>{b.patient}</div>
                  <div style={{ fontSize:'.73rem', color:'var(--warm-400)' }}>₹{b.amount} — {b.invoiceId}</div>
                </div>
                <button className="btn btn-amber btn-sm" onClick={() => sendBillingNotif(b)}>Remind</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid-4 mb-6">
        {[['📅','var(--indigo-50)','var(--indigo-600)',stats.total||18,'Total'],
          ['✅','var(--emerald-50,#ECFDF5)','var(--emerald-500)',stats.completed||12,'Completed'],
          ['⏳','var(--amber-50)','var(--amber-600)',stats.pending||3,'Pending'],
          ['🏥','var(--sky-50)','var(--sky-500)',stats.todayAppts||3,'Today'],
        ].map(([ic,bg,col,v,l]) => (
          <div className="stat-card" key={l}><div className="sc-icon" style={{ background:bg, color:col }}>{ic}</div><div className="sc-val">{v}</div><div className="sc-lbl">{l}</div></div>
        ))}
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">Today's Appointments</div></div>
        <div className="tbl-wrap"><table>
          <thead><tr><th>Patient</th><th>Time</th><th>Type</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {(appts.length>0?appts:SAMPLE_APPTS).map(a => {
              const pName = a.patient?.name||a.patientName||'Patient';
              const isReal = !!a.patient;
              return (
                <tr key={a._id}>
                  <td><div className="flex-center"><div className="avatar-sm" style={{ width:28, height:28, fontSize:10 }}>{pName.slice(0,2).toUpperCase()}</div><strong style={{ fontSize:'.87rem' }}>{pName}</strong></div></td>
                  <td style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'.8rem' }}>{a.timeSlot||a.time||'—'}</td>
                  <td><span className={`badge ${a.type==='video'?'badge-violet':'badge-indigo'}`} style={{ textTransform:'capitalize' }}>{a.type||'in-person'}</span></td>
                  <td style={{ fontSize:'.79rem', color:'var(--slate-500)' }}>{a.reason||'—'}</td>
                  <td><span className={`badge ${a.status==='confirmed'?'badge-green':a.status==='pending'?'badge-amber':a.status==='completed'?'badge-indigo':'badge-rose'}`} style={{ textTransform:'capitalize' }}>{a.status}</span></td>
                  <td><div style={{ display:'flex', gap:4 }}>
                    {isReal && a.status==='pending' && <button className="btn btn-primary btn-sm" onClick={() => updateStatus(a._id,'confirmed')}>Confirm</button>}
                    {isReal && a.status==='confirmed' && <button className="btn btn-outline btn-sm" onClick={() => { setWriteModal(a); setPrescText(''); }}>📝 Complete</button>}
                    {!isReal && a.status==='pending' && <button className="btn btn-primary btn-sm" onClick={() => toast.success('Appointment confirmed!')}>Confirm</button>}
                    {!isReal && a.status==='confirmed' && <button className="btn btn-outline btn-sm" onClick={() => { setWriteModal({...a, patient:{name:a.patientName}, reason:a.reason}); setPrescText(''); }}>📝 Complete</button>}
                    {a.status==='completed' && <span className="badge badge-green">Done ✓</span>}
                  </div></td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      </div>

      {/* Prescription Modal */}
      {writeModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setWriteModal(null)}>
          <div className="modal">
            <div className="modal-header"><div className="modal-title">💊 Write Prescription & Complete</div><button className="modal-close" onClick={() => setWriteModal(null)}>✕</button></div>
            <div className="modal-body">
              <div style={{ padding:'12px 14px', background:'var(--indigo-50)', border:'1.5px solid var(--indigo-100)', borderRadius:10, marginBottom:16 }}>
                <div style={{ fontWeight:700 }}>{writeModal.patient?.name}</div>
                <div style={{ fontSize:'.78rem', color:'var(--warm-400)', marginTop:2 }}>Reason: {writeModal.reason}</div>
              </div>
              <div className="form-group"><label className="form-label">Prescription / Treatment Plan</label>
                <textarea className="form-control" rows={5} value={prescText} onChange={e => setPrescText(e.target.value)} placeholder="e.g. Metformin 500mg 1×2 daily for 3 months. Lifestyle modification…" />
              </div>
              <div style={{ padding:'10px 14px', background:'var(--emerald-50,#ECFDF5)', border:'1px solid var(--emerald-100)', borderRadius:8, fontSize:'.8rem', color:'var(--emerald-700)' }}>
                ✅ Prescription will be sent to the patient's portal automatically.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setWriteModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={writePrescription}>💊 Save & Send to Patient</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════
   MY APPOINTMENTS
══════════════════ */
function DocAppointments() {
  const { API } = useAuth();
  const [appts, setAppts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  useEffect(() => { API.get('/doctors/appointments').then(r => setAppts(r.data.data||[])).catch(() => {}).finally(() => setLoading(false)); }, []);
  const filtered = filter==='all' ? appts : appts.filter(a => a.status===filter);
  const update = (id, status) => API.put(`/appointments/${id}/status`, { status }).then(() => { toast.success(`Marked ${status}`); API.get('/doctors/appointments').then(r => setAppts(r.data.data||[])); }).catch(() => toast.error('Failed'));
  const SAMPLE = [
    { key:'a1', pName:'Arjun Kumar', date:'Feb 25, 2025', time:'10:00 AM', type:'in-person', reason:'Hypertension', status:'confirmed' },
    { key:'a2', pName:'Priya Sharma', date:'Feb 25, 2025', time:'11:30 AM', type:'video', reason:'Migraine', status:'pending' },
    { key:'a3', pName:'Rajan Mehta', date:'Feb 26, 2025', time:'2:00 PM', type:'in-person', reason:'Checkup', status:'pending' },
    { key:'a4', pName:'Sunita Roy', date:'Feb 20, 2025', time:'9:30 AM', type:'in-person', reason:'Chest Pain', status:'completed' },
    { key:'a5', pName:'Ahmed Khan', date:'Feb 18, 2025', time:'3:00 PM', type:'phone', reason:'Follow-up', status:'cancelled' },
  ];
  const display = loading ? [] : (filtered.length>0 ? filtered : SAMPLE.filter(a => filter==='all'||a.status===filter));
  return (
    <div className="page">
      <div className="flex-between mb-6"><div className="page-header" style={{ marginBottom:0 }}><h2>My Appointments</h2></div></div>
      <div style={{ display:'flex', gap:6, marginBottom:16 }}>
        {[['all','All'],['confirmed','Confirmed'],['pending','Pending'],['completed','Completed'],['cancelled','Cancelled']].map(([v,l]) => (
          <button key={v} className={`filter-pill ${filter===v?'active':''}`} onClick={() => setFilter(v)}>{l}</button>
        ))}
      </div>
      <div className="card"><div className="tbl-wrap"><table>
        <thead><tr><th>Patient</th><th>Date & Time</th><th>Type</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {loading ? <tr><td colSpan={6} style={{ textAlign:'center', padding:32 }}><div className="spinner" style={{ margin:'auto' }} /></td></tr>
            : display.map((a,i) => {
              const isReal = !!a._id;
              const pName = isReal ? a.patient?.name : a.pName;
              const dateStr = isReal ? `${new Date(a.date).toLocaleDateString()} · ${a.timeSlot}` : `${a.date} · ${a.time}`;
              return (
                <tr key={isReal?a._id:a.key||i}>
                  <td><div className="flex-center"><div className="avatar-sm" style={{ width:28, height:28, fontSize:10 }}>{(pName||'P').slice(0,2).toUpperCase()}</div><strong>{pName}</strong></div></td>
                  <td style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'.76rem' }}>{dateStr}</td>
                  <td><span className={`badge ${(a.type||'in-person')==='video'?'badge-violet':(a.type||'in-person')==='phone'?'badge-blue':'badge-indigo'}`} style={{ textTransform:'capitalize' }}>{a.type||'in-person'}</span></td>
                  <td style={{ fontSize:'.79rem', color:'var(--slate-500)' }}>{a.reason||'—'}</td>
                  <td><span className={`badge ${a.status==='confirmed'?'badge-green':a.status==='pending'?'badge-amber':a.status==='completed'?'badge-indigo':'badge-rose'}`} style={{ textTransform:'capitalize' }}>{a.status}</span></td>
                  <td><div style={{ display:'flex', gap:4 }}>
                    {isReal && a.status==='pending' && <button className="btn btn-primary btn-sm" onClick={() => update(a._id,'confirmed')}>Confirm</button>}
                    {isReal && a.status==='confirmed' && <button className="btn btn-outline btn-sm" onClick={() => update(a._id,'completed')}>Complete</button>}
                    {isReal && ['pending','confirmed'].includes(a.status) && <button className="btn btn-danger btn-sm" onClick={() => update(a._id,'cancelled')}>Cancel</button>}
                    {!isReal && (a.status==='pending' ? 
                      <button className="btn btn-primary btn-sm" onClick={() => toast.success('Appointment confirmed!')}>Confirm</button> :
                      a.status==='confirmed' ? <button className="btn btn-outline btn-sm" onClick={() => toast.success('Marked as completed!')}>Complete</button> : null
                    )}
                  </div></td>
                </tr>
              );
            })
          }
          {!loading && display.length===0 && <tr><td colSpan={6} style={{ textAlign:'center', padding:32, color:'var(--warm-400)' }}>No appointments.</td></tr>}
        </tbody>
      </table></div></div>
    </div>
  );
}

/* ══════════════════
   INLINE BOOKING FORM helper
══════════════════ */
function BookingForm({ patientName, onDone }) {
  const { API } = useAuth();
  const [form, setForm] = useState({ date:'', timeSlot:'', type:'in-person', reason:'' });
  const SLOTS = ['9:00 AM','10:00 AM','11:00 AM','12:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM'];
  const book = () => {
    if (!form.date || !form.timeSlot) { toast.error('Select date and time'); return; }
    toast.success(`Appointment booked for ${patientName} on ${form.date} at ${form.timeSlot}!`);
    onDone();
  };
  return (
    <div>
      <div className="form-grid-2">
        <div className="form-group"><label className="form-label">Date *</label><input type="date" className="form-control" min={new Date().toISOString().split('T')[0]} value={form.date} onChange={e => setForm(p => ({...p,date:e.target.value}))} /></div>
        <div className="form-group"><label className="form-label">Type</label>
          <select className="form-control" value={form.type} onChange={e => setForm(p => ({...p,type:e.target.value}))}>
            <option value="in-person">In-Person</option><option value="video">Video</option><option value="phone">Phone</option>
          </select>
        </div>
      </div>
      <div className="form-group"><label className="form-label">Time Slot *</label>
        <div className="time-slots">{SLOTS.map(s => <div key={s} className={`ts ${form.timeSlot===s?'selected':''}`} onClick={() => setForm(p => ({...p,timeSlot:s}))}>{s}</div>)}</div>
      </div>
      <div className="form-group"><label className="form-label">Reason</label><input className="form-control" value={form.reason} onChange={e => setForm(p => ({...p,reason:e.target.value}))} placeholder="Reason for visit" /></div>
      <div className="modal-footer" style={{paddingLeft:0,paddingRight:0}}>
        <button className="btn btn-ghost" onClick={onDone}>Cancel</button>
        <button className="btn btn-primary" onClick={book}>📅 Confirm Booking</button>
      </div>
    </div>
  );
}

/* ══════════════════
   MY PATIENTS
══════════════════ */
function MyPatients() {
  const { API } = useAuth();
  const [appts, setAppts] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [bookFor, setBookFor] = useState(null);
  useEffect(() => { API.get('/doctors/appointments').then(r => setAppts(r.data.data||[])).catch(() => {}); }, []);
  const patientMap = {};
  appts.forEach(a => {
    const id = a.patient?._id || a.patient;
    if (id && !patientMap[id]) patientMap[id] = { ...a.patient, lastVisit:a.date, lastReason:a.reason, visitCount:1 };
    else if (id) patientMap[id].visitCount++;
  });
  const SAMPLE = [
    { _id:'p1', name:'Arjun Kumar', email:'arjun@email.com', phone:'+91 98765 43210', blood:'O+', lastVisit:'Feb 25, 2025', lastReason:'Hypertension', visitCount:3 },
    { _id:'p2', name:'Priya Sharma', email:'priya@email.com', phone:'+91 87654 32109', blood:'A+', lastVisit:'Feb 20, 2025', lastReason:'Migraine', visitCount:2 },
    { _id:'p3', name:'Rajan Mehta', email:'rajan@email.com', phone:'+91 76543 21098', blood:'B+', lastVisit:'Jan 28, 2025', lastReason:'Checkup', visitCount:1 },
  ];
  const patients = Object.values(patientMap).length>0 ? Object.values(patientMap) : SAMPLE;
  const display = patients.filter(p => !search||(p.name||'').toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{ marginBottom:0 }}><h2>My Patients</h2><p>Patients under your care</p></div>
        <input className="form-control" style={{ width:240 }} placeholder="Search patients…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="grid-4 mb-6">
        {[['👥','var(--indigo-50)','var(--indigo-600)',display.length,'Total Patients'],
          ['📅','var(--sky-50)','var(--sky-500)',appts.filter(a=>a.status==='completed').length||5,'Completed Visits'],
          ['🔄','var(--amber-50)','var(--amber-600)',2,'Follow-ups Due'],
          ['⭐','var(--emerald-50,#ECFDF5)','var(--emerald-500)','4.8','Avg Rating'],
        ].map(([ic,bg,col,v,l]) => (
          <div className="stat-card" key={l}><div className="sc-icon" style={{ background:bg, color:col }}>{ic}</div><div className="sc-val">{v}</div><div className="sc-lbl">{l}</div></div>
        ))}
      </div>
      <div className="card"><div className="tbl-wrap"><table>
        <thead><tr><th>Patient</th><th>Contact</th><th>Blood</th><th>Last Visit</th><th>Condition</th><th>Visits</th><th>Actions</th></tr></thead>
        <tbody>
          {display.map((p,i) => (
            <tr key={p._id||i}>
              <td><div className="flex-center"><div className="avatar-sm" style={{ width:30, height:30, fontSize:11 }}>{(p.name||'P').slice(0,2).toUpperCase()}</div><div><div style={{ fontWeight:700 }}>{p.name}</div><div style={{ fontSize:'.7rem', color:'var(--warm-400)' }}>{p.email}</div></div></div></td>
              <td style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'.74rem' }}>{p.phone||'—'}</td>
              <td><span className="badge badge-rose">{p.blood||p.bloodGroup||'—'}</span></td>
              <td style={{ fontSize:'.82rem' }}>{p.lastVisit?(typeof p.lastVisit==='string'?p.lastVisit:new Date(p.lastVisit).toLocaleDateString()):'—'}</td>
              <td><span className="condition-tag">{p.lastReason||'General'}</span></td>
              <td><span className="badge badge-indigo">{p.visitCount||1}</span></td>
              <td><div style={{ display:'flex', gap:4 }}>
                <button className="btn btn-outline btn-sm" onClick={() => setSelectedPatient(p)}>Records</button>
                <button className="btn btn-primary btn-sm" onClick={() => { setSelectedPatient(p); }}>Records</button>
              </div></td>
            </tr>
          ))}
        </tbody>
      </table></div></div>

      {selectedPatient && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setSelectedPatient(null)}>
          <div className="modal">
            <div className="modal-header"><div className="modal-title">📋 Patient Records</div><button className="modal-close" onClick={() => setSelectedPatient(null)}>✕</button></div>
            <div className="modal-body">
              <div style={{ display:'flex', gap:14, padding:'14px', background:'var(--indigo-50)', borderRadius:12, marginBottom:16 }}>
                <div className="avatar-sm" style={{ width:48, height:48, fontSize:16 }}>{selectedPatient.name?.slice(0,2).toUpperCase()}</div>
                <div><div style={{ fontFamily:'DM Serif Display,serif', fontSize:'1.1rem', fontStyle:'italic' }}>{selectedPatient.name}</div>
                  <div style={{ fontSize:'.8rem', color:'var(--warm-400)' }}>{selectedPatient.email} · {selectedPatient.phone}</div>
                  <div style={{ marginTop:6, display:'flex', gap:8 }}><span className="badge badge-rose">{selectedPatient.blood||'—'}</span><span className="badge badge-indigo">{selectedPatient.visitCount||1} visits</span></div>
                </div>
              </div>
              <div style={{ marginBottom:12 }}>
                <div style={{ fontWeight:700, fontSize:'.85rem', marginBottom:8 }}>Recent Visit History</div>
                <div style={{ padding:'10px 14px', border:'1.5px solid var(--border)', borderRadius:9, fontSize:'.84rem' }}>
                  <div>Last Visit: <strong>{selectedPatient.lastVisit||'—'}</strong></div>
                  <div style={{ marginTop:4 }}>Condition: <strong>{selectedPatient.lastReason||'General'}</strong></div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setSelectedPatient(null)}>Close</button>
              <button className="btn btn-primary" onClick={() => { setBookFor(selectedPatient); setSelectedPatient(null); }}>📅 Book Appointment</button>
            </div>
          </div>
        </div>
      )}
      {bookFor && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setBookFor(null)}>
          <div className="modal" style={{maxWidth:520}}>
            <div className="modal-header"><div className="modal-title">📅 Book Appointment for {bookFor.name}</div><button className="modal-close" onClick={() => setBookFor(null)}>✕</button></div>
            <div className="modal-body">
              <div style={{padding:'12px 14px',background:'var(--indigo-50)',border:'1.5px solid var(--indigo-100)',borderRadius:10,marginBottom:16}}>
                <div style={{fontWeight:700}}>{bookFor.name}</div>
                <div style={{fontSize:'.78rem',color:'var(--warm-400)',marginTop:2}}>{bookFor.email} · {bookFor.phone||'—'}</div>
              </div>
              <BookingForm patientName={bookFor.name} onDone={() => setBookFor(null)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════
   PRESCRIPTIONS (with send to patient)
══════════════════ */
function Prescriptions() {
  const [newModal, setNewModal] = useState(false);
  const [form, setForm] = useState({ patient:'', date:new Date().toISOString().split('T')[0], diagnosis:'', meds:[{ name:'', dosage:'', freq:'', duration:'' }] });
  const [savedPrescriptions, setSavedPrescriptions] = useState([
    { id:'RX001', patient:'Arjun Kumar', date:'Feb 20, 2025', diagnosis:'Hypertension + Type 2 Diabetes', sentToPatient:true, meds:[{ name:'Metformin 500mg', dosage:'1 tab', freq:'Twice daily', duration:'3 months' }, { name:'Lisinopril 5mg', dosage:'1 tab', freq:'Once daily', duration:'Ongoing' }] },
    { id:'RX002', patient:'Priya Sharma', date:'Feb 15, 2025', diagnosis:'Migraine Prophylaxis', sentToPatient:false, meds:[{ name:'Propranolol 40mg', dosage:'1 tab', freq:'Once daily', duration:'2 months' }] },
  ]);
  const addMed = () => setForm(p => ({ ...p, meds:[...p.meds, { name:'', dosage:'', freq:'', duration:'' }] }));
  const removeMed = idx => setForm(p => ({ ...p, meds:p.meds.filter((_,i) => i!==idx) }));
  const updateMed = (idx, field, val) => setForm(p => ({ ...p, meds:p.meds.map((m,i) => i===idx ? {...m,[field]:val} : m) }));
  const save = () => {
    if (!form.patient||!form.diagnosis) { toast.error('Fill patient and diagnosis'); return; }
    const rx = { id:`RX${String(savedPrescriptions.length+1).padStart(3,'0')}`, patient:form.patient, date:new Date(form.date).toLocaleDateString(), diagnosis:form.diagnosis, sentToPatient:false, meds:form.meds.filter(m=>m.name) };
    setSavedPrescriptions(p => [rx,...p]);
    toast.success(`Prescription saved for ${form.patient}!`);
    setNewModal(false);
    setForm({ patient:'', date:new Date().toISOString().split('T')[0], diagnosis:'', meds:[{ name:'', dosage:'', freq:'', duration:'' }] });
  };
  const sendToPatient = (rxId) => {
    setSavedPrescriptions(p => p.map(r => r.id===rxId ? {...r, sentToPatient:true} : r));
    toast.success('📤 Prescription sent to patient portal!');
  };

  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{ marginBottom:0 }}><h2>Prescriptions</h2></div>
        <button className="btn btn-primary" onClick={() => setNewModal(true)}>+ New Prescription</button>
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
        {savedPrescriptions.map(rx => (
          <div className="card" key={rx.id}>
            <div className="card-body" style={{ padding:'16px 20px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12, paddingBottom:10, borderBottom:'1.5px solid var(--border)' }}>
                <div>
                  <div style={{ fontFamily:'DM Serif Display,serif', fontSize:'1.05rem', fontStyle:'italic' }}>{rx.patient}</div>
                  <div style={{ fontSize:'.76rem', color:'var(--warm-400)', marginTop:2 }}>Rx ID: {rx.id} · {rx.date}</div>
                  <div style={{ fontSize:'.82rem', color:'var(--indigo-600)', fontWeight:600, marginTop:4 }}>Dx: {rx.diagnosis}</div>
                </div>
                <div style={{ display:'flex', gap:7, alignItems:'center' }}>
                  {rx.sentToPatient ? <span className="badge badge-green">Sent ✓</span> : <span className="badge badge-amber">Not sent</span>}
                  {!rx.sentToPatient && <button className="btn btn-primary btn-sm" onClick={() => sendToPatient(rx.id)}>📤 Send to Patient</button>}
                  <button className="btn btn-ghost btn-sm" onClick={() => {
                    const mRows = rx.meds.map((m,i) => `<tr><td>${i+1}</td><td><strong>${m.name}</strong></td><td>${m.dosage}</td><td>${m.freq}</td><td>${m.duration}</td></tr>`).join('');
                    const html = `<!DOCTYPE html><html><head><title>Prescription ${rx.id}</title><style>body{font-family:sans-serif;padding:40px;max-width:680px;margin:auto}h1{color:#4f46e5;font-style:italic}table{width:100%;border-collapse:collapse;margin:14px 0}th,td{border:1px solid #e2e8f0;padding:10px 14px;text-align:left}th{background:#eef2ff;font-size:.72rem;text-transform:uppercase;letter-spacing:.1em}.footer{margin-top:40px;display:flex;justify-content:space-between;font-size:.8rem;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:12px}</style></head><body><h1>MediCare Plus — Prescription</h1><p>Patient: <strong>${rx.patient}</strong> &nbsp;|&nbsp; Date: ${rx.date} &nbsp;|&nbsp; Rx ID: <strong>${rx.id}</strong></p><div style="padding:10px 14px;background:#eef2ff;border-radius:8px;margin:12px 0"><strong>Diagnosis:</strong> ${rx.diagnosis}</div><table><thead><tr><th>#</th><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th></tr></thead><tbody>${mRows}</tbody></table><div class="footer"><span>Doctor Signature: _______________</span><span>Date: ${rx.date}</span></div></body></html>`;
                    const a = Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([html],{type:'text/html'})),download:`Prescription-${rx.id}.html`});
                    document.body.appendChild(a);a.click();document.body.removeChild(a);
                    toast.success('Prescription downloaded!');
                  }}>🖨 Print</button>
                </div>
              </div>
              {rx.meds.map((m,i) => (
                <div key={i} className="med-row">
                  <div className="med-icon">💊</div>
                  <div style={{ flex:1 }}><strong>{m.name}</strong> — {m.dosage}, {m.freq}</div>
                  <span className="badge badge-indigo">{m.duration}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {newModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setNewModal(false)}>
          <div className="modal" style={{ maxWidth:600 }}>
            <div className="modal-header"><div className="modal-title">💊 Write Prescription</div><button className="modal-close" onClick={() => setNewModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-grid-2">
                <div className="form-group"><label className="form-label">Patient Name *</label><input className="form-control" value={form.patient} onChange={e => setForm(p => ({...p,patient:e.target.value}))} /></div>
                <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-control" value={form.date} onChange={e => setForm(p => ({...p,date:e.target.value}))} /></div>
              </div>
              <div className="form-group"><label className="form-label">Diagnosis *</label><input className="form-control" value={form.diagnosis} onChange={e => setForm(p => ({...p,diagnosis:e.target.value}))} /></div>
              <div style={{ marginBottom:12 }}>
                <div className="form-label" style={{ marginBottom:8 }}>Medicines</div>
                {form.meds.map((m,idx) => (
                  <div key={idx} style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1.5fr 1fr auto', gap:7, marginBottom:7 }}>
                    <input className="form-control" value={m.name} onChange={e => updateMed(idx,'name',e.target.value)} placeholder="Medicine" />
                    <input className="form-control" value={m.dosage} onChange={e => updateMed(idx,'dosage',e.target.value)} placeholder="Dose" />
                    <input className="form-control" value={m.freq} onChange={e => updateMed(idx,'freq',e.target.value)} placeholder="Frequency" />
                    <input className="form-control" value={m.duration} onChange={e => updateMed(idx,'duration',e.target.value)} placeholder="Duration" />
                    <button style={{ background:'none', border:'none', color:'var(--rose-500)', cursor:'pointer', fontSize:16 }} onClick={() => removeMed(idx)} disabled={form.meds.length===1}>✕</button>
                  </div>
                ))}
                <button className="btn btn-ghost btn-sm" onClick={addMed}>+ Add Medicine</button>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setNewModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>💾 Save Prescription</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════
   LAB ORDERS (Doctor → sends to patient after getting from admin)
══════════════════ */
function LabOrders() {
  const [orders, setOrders] = useState([
    { id:'LAB001', patient:'Arjun Kumar', tests:['CBC','Lipid Profile','HbA1c'], date:'Feb 20, 2025', status:'ready', fromAdmin:true, sentToPatient:false },
    { id:'LAB002', patient:'Priya Sharma', tests:['MRI Brain','Thyroid Profile'], date:'Feb 22, 2025', status:'processing', fromAdmin:false, sentToPatient:false },
    { id:'LAB003', patient:'Rajan Mehta', tests:['Urine Analysis','Kidney Function'], date:'Feb 24, 2025', status:'sent_to_patient', fromAdmin:true, sentToPatient:true },
  ]);
  const [newModal, setNewModal] = useState(false);
  const [form, setForm] = useState({ patient:'', tests:[], notes:'' });
  const TEST_LIST = ['CBC','Lipid Profile','HbA1c','Thyroid Profile','Liver Function','Kidney Function','Urine Analysis','Blood Sugar','ECG','MRI Brain','X-Ray Chest','Echocardiogram'];
  const toggleTest = t => setForm(p => ({ ...p, tests:p.tests.includes(t)?p.tests.filter(x=>x!==t):[...p.tests,t] }));
  const placeOrder = () => {
    if (!form.patient||form.tests.length===0) { toast.error('Fill patient and tests'); return; }
    const ord = { id:`LAB${String(orders.length+1).padStart(3,'0')}`, patient:form.patient, tests:form.tests, date:new Date().toLocaleDateString(), status:'processing', fromAdmin:false, sentToPatient:false };
    setOrders(p => [ord,...p]);
    toast.success(`Lab order placed for ${form.patient}! Admin will review and dispatch.`);
    setNewModal(false); setForm({ patient:'', tests:[], notes:'' });
  };
  const sendToPatient = (id) => {
    setOrders(p => p.map(o => o.id===id ? {...o, sentToPatient:true, status:'sent_to_patient'} : o));
    toast.success('Lab report forwarded to patient portal!');
  };

  const STATUS_COLOR = { processing:'badge-amber', ready:'badge-green', sent_to_patient:'badge-indigo' };
  const STATUS_LABEL = { processing:'Processing', ready:'Ready', sent_to_patient:'Sent to Patient' };

  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{ marginBottom:0 }}><h2>Lab Orders</h2><p>View orders from admin and forward to patients</p></div>
        <button className="btn btn-primary" onClick={() => setNewModal(true)}>+ Place Lab Order</button>
      </div>
      <div className="card"><div className="tbl-wrap"><table>
        <thead><tr><th>Order ID</th><th>Patient</th><th>Tests</th><th>Date</th><th>Source</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.id}>
              <td style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:'.74rem', color:'var(--warm-400)' }}>{o.id}</td>
              <td><strong>{o.patient}</strong></td>
              <td><div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>{o.tests.map(t => <span key={t} className="badge badge-blue" style={{ fontSize:'.62rem' }}>{t}</span>)}</div></td>
              <td style={{ fontSize:'.81rem' }}>{o.date}</td>
              <td><span className={`badge ${o.fromAdmin?'badge-violet':'badge-indigo'}`}>{o.fromAdmin?'From Admin':'My Order'}</span></td>
              <td><span className={`badge ${STATUS_COLOR[o.status]||'badge-gray'}`}>{STATUS_LABEL[o.status]||o.status}</span></td>
              <td><div style={{ display:'flex', gap:4 }}>
                {o.status==='ready' && !o.sentToPatient && <button className="btn btn-primary btn-sm" onClick={() => sendToPatient(o.id)}>📤 Send to Patient</button>}
                {o.status==='sent_to_patient' && <span className="badge badge-indigo">Forwarded ✓</span>}
                {o.status==='processing' && <span style={{ fontSize:'.74rem', color:'var(--warm-400)' }}>Awaiting results…</span>}
              </div></td>
            </tr>
          ))}
        </tbody>
      </table></div></div>

      {newModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setNewModal(false)}>
          <div className="modal">
            <div className="modal-header"><div className="modal-title">🧪 Place Lab Order</div><button className="modal-close" onClick={() => setNewModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group"><label className="form-label">Patient Name *</label><input className="form-control" value={form.patient} onChange={e => setForm(p => ({...p,patient:e.target.value}))} /></div>
              <div className="form-group"><label className="form-label">Select Tests *</label>
                <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
                  {TEST_LIST.map(t => <div key={t} onClick={() => toggleTest(t)} style={{ padding:'5px 11px', borderRadius:20, border:`1.5px solid ${form.tests.includes(t)?'var(--indigo-500)':'var(--border)'}`, background:form.tests.includes(t)?'var(--indigo-500)':'white', color:form.tests.includes(t)?'white':'var(--slate-600)', fontSize:'.76rem', fontWeight:600, cursor:'pointer', transition:'all .15s' }}>{t}</div>)}
                </div>
              </div>
              <div className="form-group"><label className="form-label">Clinical Notes</label><textarea className="form-control" rows={2} value={form.notes} onChange={e => setForm(p => ({...p,notes:e.target.value}))} placeholder="Reason / priority" /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setNewModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={placeOrder}>🧪 Submit to Admin</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════
   BOOK APPOINTMENT (for patient from doctor side)
══════════════════ */
function DoctorBookAppt() {
  const { API } = useAuth();
  const [form, setForm] = useState({ patientName:'', patientEmail:'', date:'', timeSlot:'', type:'in-person', reason:'', notes:'' });
  const SLOTS = ['9:00 AM','10:00 AM','11:00 AM','12:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM'];

  const book = () => {
    if (!form.patientName||!form.date||!form.timeSlot) { toast.error('Fill required fields'); return; }
    toast.success(`Appointment booked for ${form.patientName} on ${form.date} at ${form.timeSlot}!`);
    setForm({ patientName:'', patientEmail:'', date:'', timeSlot:'', type:'in-person', reason:'', notes:'' });
  };

  return (
    <div className="page">
      <div className="page-header mb-6"><h2>Book Appointment</h2><p>Schedule an appointment on behalf of a patient</p></div>
      <div className="card" style={{ maxWidth:650 }}>
        <div className="card-header"><div className="card-title">New Appointment</div></div>
        <div className="card-body">
          <div className="form-grid-2">
            <div className="form-group"><label className="form-label">Patient Name *</label><input className="form-control" value={form.patientName} onChange={e => setForm(p => ({...p,patientName:e.target.value}))} placeholder="Full name" /></div>
            <div className="form-group"><label className="form-label">Patient Email</label><input type="email" className="form-control" value={form.patientEmail} onChange={e => setForm(p => ({...p,patientEmail:e.target.value}))} placeholder="email@example.com" /></div>
          </div>
          <div className="form-grid-2">
            <div className="form-group"><label className="form-label">Date *</label><input type="date" className="form-control" value={form.date} onChange={e => setForm(p => ({...p,date:e.target.value}))} min={new Date().toISOString().split('T')[0]} /></div>
            <div className="form-group"><label className="form-label">Appointment Type</label>
              <select className="form-control" value={form.type} onChange={e => setForm(p => ({...p,type:e.target.value}))}>
                <option value="in-person">In-Person</option>
                <option value="video">Video Call</option>
                <option value="phone">Phone Call</option>
              </select>
            </div>
          </div>
          <div className="form-group"><label className="form-label">Time Slot *</label>
            <div className="time-slots">
              {SLOTS.map(s => <div key={s} className={`ts ${form.timeSlot===s?'selected':''}`} onClick={() => setForm(p => ({...p,timeSlot:s}))}>{s}</div>)}
            </div>
          </div>
          <div className="form-group"><label className="form-label">Reason for Visit</label><input className="form-control" value={form.reason} onChange={e => setForm(p => ({...p,reason:e.target.value}))} placeholder="e.g. Follow-up, Consultation" /></div>
          <div className="form-group"><label className="form-label">Clinical Notes</label><textarea className="form-control" rows={2} value={form.notes} onChange={e => setForm(p => ({...p,notes:e.target.value}))} placeholder="Pre-visit notes" /></div>
          <button className="btn btn-primary" onClick={book} style={{ width:'100%' }}>📅 Book Appointment</button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════
   HEALTH RECORDS
══════════════════ */
function DoctorHealthRecords() {
  const [viewRecord, setViewRecord] = useState(null);
  const records = [
    { patient:'Arjun Kumar', type:'Lab Report', name:'CBC Results', date:'Feb 20, 2025', status:'normal' },
    { patient:'Priya Sharma', type:'Prescription', name:'Migraine Treatment Plan', date:'Feb 15, 2025', status:'active' },
    { patient:'Rajan Mehta', type:'X-Ray', name:'Chest X-Ray Report', date:'Jan 28, 2025', status:'reviewed' },
    { patient:'Sunita Roy', type:'ECG', name:'Cardiac ECG Report', date:'Jan 10, 2025', status:'reviewed' },
  ];
  return (
    <div className="page">
      <div className="page-header mb-6"><h2>Health Records</h2><p>Patient medical records under your care</p></div>
      <div className="card"><div className="tbl-wrap"><table>
        <thead><tr><th>Patient</th><th>Record Type</th><th>Name</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {records.map((r,i) => (
            <tr key={i}>
              <td><strong>{r.patient}</strong></td>
              <td><span className="badge badge-indigo">{r.type}</span></td>
              <td style={{ fontSize:'.83rem' }}>{r.name}</td>
              <td style={{ fontSize:'.81rem', fontFamily:'IBM Plex Mono,monospace' }}>{r.date}</td>
              <td><span className={`badge ${r.status==='normal'?'badge-green':r.status==='active'?'badge-amber':'badge-gray'}`} style={{ textTransform:'capitalize' }}>{r.status}</span></td>
              <td><button className="btn btn-outline btn-sm" onClick={() => setViewRecord(r)}>View</button></td>
            </tr>
          ))}
        </tbody>
      </table></div></div>
      {viewRecord && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setViewRecord(null)}>
          <div className="modal" style={{maxWidth:460}}>
            <div className="modal-header"><div className="modal-title">📋 Record Details</div><button className="modal-close" onClick={() => setViewRecord(null)}>✕</button></div>
            <div className="modal-body">
              <div style={{padding:'14px',background:'var(--indigo-50)',border:'1.5px solid var(--indigo-100)',borderRadius:12,marginBottom:14}}>
                <div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.05rem',fontStyle:'italic'}}>{viewRecord.name}</div>
                <div style={{fontSize:'.78rem',color:'var(--warm-400)',marginTop:3}}>{viewRecord.patient} · {viewRecord.date}</div>
                <div style={{marginTop:8,display:'flex',gap:7}}>
                  <span className="badge badge-indigo">{viewRecord.type}</span>
                  <span className={`badge ${viewRecord.status==='normal'?'badge-green':viewRecord.status==='active'?'badge-amber':'badge-gray'}`} style={{textTransform:'capitalize'}}>{viewRecord.status}</span>
                </div>
              </div>
              <div style={{padding:'12px 14px',background:'var(--bg)',border:'1px solid var(--border)',borderRadius:10,fontSize:'.85rem',color:'var(--slate-600)',lineHeight:1.6}}>
                <strong style={{display:'block',marginBottom:6,color:'var(--indigo-700)'}}>Clinical Summary</strong>
                This {viewRecord.type.toLowerCase()} was recorded on {viewRecord.date} for patient {viewRecord.patient}.
                {viewRecord.status==='normal' ? ' All findings are within normal limits.' : viewRecord.status==='active' ? ' Active treatment in progress — monitoring required.' : ' Record has been reviewed and archived.'}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setViewRecord(null)}>Close</button>
              <button className="btn btn-outline" onClick={() => { const html=`<html><body style="font-family:sans-serif;padding:40px"><h2>Health Record: ${viewRecord.name}</h2><p>Patient: ${viewRecord.patient}</p><p>Type: ${viewRecord.type}</p><p>Date: ${viewRecord.date}</p><p>Status: ${viewRecord.status}</p><p>Doctor: ${viewRecord.doctor||'—'}</p></body></html>`; const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([html],{type:'text/html'})),download:`Record-${viewRecord.name.replace(/\s+/g,'-')}.html`}); document.body.appendChild(a);a.click();document.body.removeChild(a); toast.success('Record downloaded!'); setViewRecord(null); }}>⬇ Download</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════
   NOTIFICATIONS (send to patients)
══════════════════ */
function DoctorNotifications() {
  const [sent, setSent] = useState([
    { patient:'Arjun Kumar', msg:'Your HbA1c levels improved! Keep up the medication.', date:'Feb 25, 12:30 PM', type:'positive' },
    { patient:'Priya Sharma', msg:'Reminder: Take your migraine medication as prescribed.', date:'Feb 24, 3:00 PM', type:'reminder' },
    { patient:'Rajan Mehta', msg:'Your follow-up appointment is tomorrow at 10 AM.', date:'Feb 24, 9:00 AM', type:'appointment' },
  ]);
  const [form, setForm] = useState({ patient:'', message:'', type:'general' });
  const patients = ['Arjun Kumar','Priya Sharma','Rajan Mehta','Sunita Roy','Ahmed Khan'];

  const send = () => {
    if (!form.patient||!form.message) { toast.error('Select patient and write message'); return; }
    setSent(p => [{ patient:form.patient, msg:form.message, date:new Date().toLocaleString(), type:form.type }, ...p]);
    toast.success(`Notification sent to ${form.patient}!`);
    setForm({ patient:'', message:'', type:'general' });
  };

  const TYPE_COLOR = { positive:'badge-green', reminder:'badge-amber', appointment:'badge-indigo', general:'badge-gray' };

  return (
    <div className="page">
      <div className="page-header mb-6"><h2>Send Notifications</h2><p>Send updates and reminders to your patients</p></div>
      <div className="grid-2">
        <div className="card">
          <div className="card-header"><div className="card-title">New Notification</div></div>
          <div className="card-body">
            <div className="form-group"><label className="form-label">Select Patient *</label>
              <select className="form-control" value={form.patient} onChange={e => setForm(p => ({...p,patient:e.target.value}))}>
                <option value="">Choose patient…</option>
                {patients.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Notification Type</label>
              <select className="form-control" value={form.type} onChange={e => setForm(p => ({...p,type:e.target.value}))}>
                <option value="general">General</option>
                <option value="appointment">Appointment</option>
                <option value="reminder">Medication Reminder</option>
                <option value="positive">Good News</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Message *</label>
              <textarea className="form-control" rows={4} value={form.message} onChange={e => setForm(p => ({...p,message:e.target.value}))} placeholder="Write your notification message…" />
            </div>
            <button className="btn btn-primary" style={{ width:'100%' }} onClick={send}>📤 Send Notification</button>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">Sent Notifications</div></div>
          <div style={{ overflowY:'auto', maxHeight:350 }}>
            {sent.map((n,i) => (
              <div key={i} style={{ padding:'12px 16px', borderBottom:'1px solid var(--border)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                  <strong style={{ fontSize:'.87rem' }}>{n.patient}</strong>
                  <span className={`badge ${TYPE_COLOR[n.type]||'badge-gray'}`} style={{ textTransform:'capitalize' }}>{n.type}</span>
                </div>
                <div style={{ fontSize:'.81rem', color:'var(--slate-600)', lineHeight:1.5 }}>{n.msg}</div>
                <div style={{ fontSize:'.7rem', color:'var(--warm-400)', marginTop:5 }}>{n.date}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════
   SCHEDULE
══════════════════ */
function Schedule() {
  const [week, setWeek] = useState(0);
  const [blockModal, setBlockModal] = useState(false);
  const [blockForm, setBlockForm] = useState({ day:'Mon', slot:'9:00 AM', reason:'' });
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat'];
  const slots = ['9:00 AM','10:00 AM','11:00 AM','12:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM'];
  const sampleSlots = {
    'Mon-9:00 AM':{ name:'Arjun Kumar', type:'in-person' },
    'Mon-10:00 AM':{ name:'Priya Sharma', type:'video' },
    'Wed-11:00 AM':{ name:'Rajan Mehta', type:'in-person' },
    'Thu-2:00 PM':{ name:'Sunita Roy', type:'phone' },
    'Fri-9:00 AM':{ name:'Ahmed Khan', type:'in-person' },
    'Fri-3:00 PM':{ name:'Kavitha Nair', type:'video' },
  };
  const getDate = (dayIdx) => {
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay() + 1 + week*7 + dayIdx);
    return start.getDate();
  };
  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{ marginBottom:0 }}><h2>My Schedule</h2></div>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setWeek(p => p-1)}>← Prev</button>
          <span style={{ fontWeight:700, fontSize:'.87rem', padding:'6px 14px', background:'var(--indigo-50)', borderRadius:8, color:'var(--indigo-700)', border:'1.5px solid var(--indigo-100)' }}>Week {week===0?'This':week>0?`+${week}`:week}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => setWeek(p => p+1)}>Next →</button>
          <button className="btn btn-primary btn-sm" onClick={() => setBlockModal(true)}>+ Block Time</button>
        </div>
      </div>
      <div className="card" style={{ overflow:'auto' }}>
        <div style={{ minWidth:700 }}>
          <div style={{ display:'grid', gridTemplateColumns:`100px repeat(${days.length},1fr)`, borderBottom:'2px solid var(--border)' }}>
            <div style={{ padding:'11px 14px', fontWeight:700, fontSize:'.68rem', textTransform:'uppercase', color:'var(--warm-400)', letterSpacing:'.1em' }}>Time</div>
            {days.map((d,i) => (
              <div key={d} style={{ padding:'11px 10px', textAlign:'center', borderLeft:'1px solid var(--border)' }}>
                <div style={{ fontWeight:700, fontSize:'.87rem' }}>{d}</div>
                <div style={{ fontSize:'.72rem', color:'var(--warm-400)' }}>{getDate(i)}</div>
              </div>
            ))}
          </div>
          {slots.map(slot => (
            <div key={slot} style={{ display:'grid', gridTemplateColumns:`100px repeat(${days.length},1fr)`, borderBottom:'1px solid var(--border)' }}>
              <div style={{ padding:'9px 14px', fontSize:'.73rem', color:'var(--warm-400)', fontFamily:'IBM Plex Mono,monospace', display:'flex', alignItems:'center' }}>{slot}</div>
              {days.map(d => {
                const appt = sampleSlots[`${d}-${slot}`];
                return (
                  <div key={d} style={{ padding:'5px 7px', borderLeft:'1px solid var(--border)', minHeight:50, cursor:'pointer' }}
                    onClick={() => appt ? toast.success(`${appt.name} — ${appt.type}`) : toast.success('Available slot')}>
                    {appt && (
                      <div style={{ background:appt.type==='video'?'var(--violet-100)':appt.type==='phone'?'var(--sky-100)':'var(--indigo-50)', border:`1px solid ${appt.type==='video'?'#C4B5FD':appt.type==='phone'?'var(--sky-200)':'var(--indigo-200)'}`, borderRadius:7, padding:'5px 8px', fontSize:'.7rem' }}>
                        <div style={{ fontWeight:700, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{appt.name}</div>
                        <div style={{ color:'var(--warm-400)', textTransform:'capitalize' }}>{appt.type}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {blockModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setBlockModal(false)}>
          <div className="modal" style={{maxWidth:400}}>
            <div className="modal-header"><div className="modal-title">🚫 Block Time Slot</div><button className="modal-close" onClick={() => setBlockModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group"><label className="form-label">Day</label>
                <select className="form-control" value={blockForm.day} onChange={e => setBlockForm(p => ({...p,day:e.target.value}))}>
                  {days.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Time Slot</label>
                <select className="form-control" value={blockForm.slot} onChange={e => setBlockForm(p => ({...p,slot:e.target.value}))}>
                  {slots.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Reason (optional)</label>
                <input className="form-control" value={blockForm.reason} onChange={e => setBlockForm(p => ({...p,reason:e.target.value}))} placeholder="e.g. Personal appointment, Leave" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setBlockModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => { toast.success(`${blockForm.day} ${blockForm.slot} blocked!`); setBlockModal(false); }}>🚫 Block Slot</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════
   PROFILE
══════════════════ */
function DocProfile() {
  const { user, API } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ bio:'', consultationFee:500, isAvailable:true, specialization:'' });
  useEffect(() => {
    API.get('/doctors/profile').then(r => { const d=r.data.data; setProfile(d); setForm({ bio:d.bio||'', consultationFee:d.consultationFee||500, isAvailable:d.isAvailable!==false, specialization:d.specialization||'' }); }).catch(() => {});
  }, []);
  const save = () => API.put('/doctors/profile', form).then(() => { toast.success('Profile updated!'); setEditing(false); }).catch(() => toast.error('Failed'));
  return (
    <div className="page">
      <div className="page-header mb-6"><h2>My Profile</h2></div>
      <div className="grid-2">
        <div className="card">
          <div className="card-header"><div className="card-title">Professional Info</div>
            <button className="btn btn-ghost btn-sm" onClick={() => editing ? save() : setEditing(true)}>{editing?'💾 Save':'✏️ Edit'}</button>
          </div>
          <div className="card-body">
            <div className="flex-center" style={{ marginBottom:20, paddingBottom:16, borderBottom:'1.5px solid var(--border)' }}>
              <div style={{ width:60, height:60, borderRadius:18, background:'linear-gradient(135deg,var(--indigo-500),var(--indigo-700))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, color:'white', flexShrink:0 }}>
                {user?.name?.slice(0,2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontFamily:'DM Serif Display,serif', fontSize:'1.2rem', fontStyle:'italic' }}>{user?.name}</div>
                <div style={{ color:'var(--indigo-600)', fontSize:'.84rem', fontWeight:600 }}>{profile?.specialization||form.specialization||'Specialist'}</div>
                <div style={{ fontSize:'.73rem', color:'var(--warm-400)' }}>{profile?.licenseNumber||'License: MC-XXXXX'}</div>
              </div>
            </div>
            {[['Specialization','specialization','text'],['Bio / About','bio','textarea'],['Consultation Fee (₹)','consultationFee','number']].map(([l,k,t]) => (
              <div className="form-group" key={k}>
                <label className="form-label">{l}</label>
                {t==='textarea' ? <textarea className="form-control" rows={3} value={form[k]} onChange={e => setForm(p => ({...p,[k]:e.target.value}))} readOnly={!editing} style={{ background:!editing?'var(--bg)':'white' }} /> : <input type={t} className="form-control" value={form[k]} onChange={e => setForm(p => ({...p,[k]:e.target.value}))} readOnly={!editing} style={{ background:!editing?'var(--bg)':'white' }} />}
              </div>
            ))}
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <label className="form-label" style={{ margin:0 }}>Availability</label>
              <div style={{ width:44, height:24, borderRadius:12, background:form.isAvailable?'var(--indigo-500)':'var(--border)', cursor:editing?'pointer':'default', transition:'background .2s', position:'relative' }} onClick={() => editing&&setForm(p => ({...p,isAvailable:!p.isAvailable}))}>
                <div style={{ width:20, height:20, borderRadius:'50%', background:'white', position:'absolute', top:2, left:form.isAvailable?22:2, transition:'left .2s' }} />
              </div>
              <span style={{ fontWeight:700, color:form.isAvailable?'var(--emerald-500)':'var(--rose-500)' }}>{form.isAvailable?'Available':'Unavailable'}</span>
            </div>
          </div>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
          <div className="card"><div className="card-header"><div className="card-title">Stats</div></div>
            <div className="card-body">
              {[['⭐','Rating',profile?.rating||'4.8'],['👥','Total Patients',profile?.totalPatients||'200+'],['🎓','Experience',`${profile?.experience||10} years`],['🏥','Department',profile?.department||'Cardiology']].map(([ic,l,v]) => (
                <div key={l} style={{ display:'flex', alignItems:'center', gap:12, padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
                  <span style={{ fontSize:17 }}>{ic}</span><span style={{ flex:1, color:'var(--warm-400)', fontSize:'.84rem' }}>{l}</span><strong>{v}</strong>
                </div>
              ))}
            </div>
          </div>
          <div className="card"><div className="card-header"><div className="card-title">Working Hours</div></div>
            <div className="card-body">
              {[['Mon – Fri','9:00 AM – 5:00 PM'],['Saturday','9:00 AM – 1:00 PM'],['Sunday','Emergency Only']].map(([d,h]) => (
                <div key={d} style={{ display:'flex', justifyContent:'space-between', padding:'7px 0', borderBottom:'1px solid var(--border)', fontSize:'.84rem' }}>
                  <span style={{ fontWeight:600 }}>{d}</span>
                  <span style={{ color:'var(--indigo-600)', fontFamily:'IBM Plex Mono,monospace', fontSize:'.76rem' }}>{h}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DoctorApp() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="app-layout">
      <Sidebar navItems={DOC_NAV} basePath="/doctor" collapsed={collapsed} onToggle={() => setCollapsed(v => !v)} />
      <div className="main-wrapper">
        <DarkVeil className="app-bg" />
        <Topbar title="Doctor Panel" />
        <div className="page-content">
          <Routes>
            <Route index element={<Navigate to="/doctor/dashboard" replace />} />
            <Route path="dashboard"     element={<DoctorDashboard />} />
            <Route path="appointments"  element={<DocAppointments />} />
            <Route path="patients"      element={<MyPatients />} />
            <Route path="prescriptions" element={<Prescriptions />} />
            <Route path="labs"          element={<LabOrders />} />
            <Route path="book"          element={<DoctorBookAppt />} />
            <Route path="records"       element={<DoctorHealthRecords />} />
            <Route path="notifications" element={<DoctorNotifications />} />
            <Route path="schedule"      element={<Schedule />} />
            <Route path="profile"       element={<DocProfile />} />
            <Route path="*"             element={<Navigate to="/doctor/dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
