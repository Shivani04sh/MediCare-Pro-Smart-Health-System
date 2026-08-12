import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ALL_SLOTS = ['9:00 AM','9:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','2:00 PM','2:30 PM','3:00 PM','3:30 PM','4:00 PM','4:30 PM','5:00 PM'];

export default function Appointments({setTitle}) {
  const {API} = useAuth();
  const [appts,setAppts] = useState([]);
  const [doctors,setDoctors] = useState([]);
  const [loading,setLoading] = useState(true);
  const [modal,setModal] = useState(false);         // book modal
  const [reschedModal,setReschedModal] = useState(null); // reschedule modal {appt}
  const [viewModal,setViewModal] = useState(null);  // view details modal
  const [slots,setSlots] = useState([]);
  const [bookLoading,setBookLoading] = useState(false);
  const [filterStatus,setFilterStatus] = useState('all');
  const [form,setForm] = useState({doctorId:'',date:'',timeSlot:'',type:'in-person',reason:''});
  const [rform,setRform] = useState({date:'',timeSlot:'',reason:''});

  useEffect(()=>{setTitle?.('Appointments');loadAll();},[]);
  const loadAll=()=>{
    setLoading(true);
    Promise.all([
      API.get('/appointments'),
      API.get('/doctors'),
    ]).then(([a,d])=>{setAppts(a.data.data||[]);setDoctors(d.data.data||[]);}).catch(()=>{}).finally(()=>setLoading(false));
  };

  const loadSlots=async(doctorId,date,excludeApptId=null)=>{
    if(!doctorId||!date){setSlots([]);return;}
    try{
      const r=await API.get(`/appointments/slots/${doctorId}?date=${date}`);
      const raw=r.data.data||[];
      // if rescheduling, free the old slot
      setSlots(raw.map(s=>({...s,available:s.available||(excludeApptId&&appts.find(a=>a._id===excludeApptId)?.timeSlot===s.slot)})));
    }catch{setSlots(ALL_SLOTS.map(s=>({slot:s,available:true})));}
  };

  useEffect(()=>{if(form.doctorId&&form.date) loadSlots(form.doctorId,form.date);},[form.doctorId,form.date]);
  useEffect(()=>{
    if(reschedModal&&rform.date){
      const docUserId=reschedModal.doctor?._id||reschedModal.doctor;
      const docProfile=doctors.find(d=>d.user?._id===docUserId||d._id===docUserId);
      loadSlots(docUserId,rform.date,reschedModal._id);
    }
  },[rform.date,reschedModal]);

  const book=async()=>{
    if(!form.doctorId||!form.date||!form.timeSlot){toast.error('Please fill all required fields');return;}
    setBookLoading(true);
    try{
      await API.post('/appointments',form);
      toast.success('✅ Appointment booked successfully!');
      setModal(false);setForm({doctorId:'',date:'',timeSlot:'',type:'in-person',reason:''});setSlots([]);
      loadAll();
    }catch(err){toast.error(err.response?.data?.message||'Booking failed');}
    finally{setBookLoading(false);}
  };

  const reschedule=async()=>{
    if(!rform.date||!rform.timeSlot){toast.error('Please select a new date and time slot');return;}
    setBookLoading(true);
    try{
      // cancel old and create new
      await API.put(`/appointments/${reschedModal._id}/status`,{status:'cancelled',cancelReason:'Rescheduled by patient'});
      const docUserId=reschedModal.doctor?._id||reschedModal.doctor;
      await API.post('/appointments',{doctorId:docUserId,date:rform.date,timeSlot:rform.timeSlot,type:reschedModal.type,reason:rform.reason||reschedModal.reason});
      toast.success('✅ Appointment rescheduled successfully!');
      setReschedModal(null);setRform({date:'',timeSlot:'',reason:''});setSlots([]);
      loadAll();
    }catch(err){toast.error(err.response?.data?.message||'Reschedule failed');}
    finally{setBookLoading(false);}
  };

  const cancel=async(id)=>{
    if(!confirm('Are you sure you want to cancel this appointment?')) return;
    try{await API.put(`/appointments/${id}/status`,{status:'cancelled',cancelReason:'Cancelled by patient'});toast.success('Appointment cancelled');loadAll();}
    catch{toast.error('Failed to cancel');}
  };

  const sBadge=s=>({confirmed:'badge-green',pending:'badge-amber',completed:'badge-green',cancelled:'badge-rose','no-show':'badge-gray'}[s]||'badge-gray');
  const today=new Date().toISOString().split('T')[0];
  const filteredAppts=filterStatus==='all'?appts:appts.filter(a=>a.status===filterStatus);

  // Sample appointments if none from API
  const displayAppts = filteredAppts.length>0||appts.length>0?filteredAppts:[
    {_id:'s1',doctor:{name:'Dr. R. Sharma',_id:'d1'},doctorProfile:{specialization:'Cardiology',consultationFee:800},date:new Date('2025-02-25'),timeSlot:'10:00 AM',type:'in-person',status:'confirmed',reason:'Follow-up for hypertension'},
    {_id:'s2',doctor:{name:'Dr. P. Mehta',_id:'d2'},doctorProfile:{specialization:'Neurology',consultationFee:750},date:new Date('2025-03-02'),timeSlot:'2:30 PM',type:'video',status:'pending',reason:'Migraine consultation'},
    {_id:'s3',doctor:{name:'Dr. A. Khan',_id:'d3'},doctorProfile:{specialization:'General Medicine',consultationFee:400},date:new Date('2025-01-15'),timeSlot:'11:00 AM',type:'in-person',status:'completed',reason:'Routine checkup'},
  ];

  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{marginBottom:0}}><h2>Appointments</h2><p>Manage, book, and reschedule your consultations</p></div>
        <button className="btn btn-primary" onClick={()=>setModal(true)}>+ Book Appointment</button>
      </div>

      {/* Stats */}
      <div className="grid-4 mb-6">
        {[['📅','var(--indigo-50)','var(--indigo-600)',appts.filter(a=>['confirmed','pending'].includes(a.status)).length||3,'Upcoming'],
          ['✅','var(--emerald-100)','var(--emerald-500)',appts.filter(a=>a.status==='completed').length||1,'Completed'],
          ['⏳','#FEF3C7','var(--amber-600)',appts.filter(a=>a.status==='pending').length||1,'Pending'],
          ['❌','var(--rose-100)','var(--rose-500)',appts.filter(a=>a.status==='cancelled').length||0,'Cancelled'],
        ].map(([ic,bg,col,v,l])=>(
          <div className="stat-card" key={l}><div className="sc-icon" style={{background:bg,color:col}}>{ic}</div><div className="sc-val">{v}</div><div className="sc-lbl">{l}</div></div>
        ))}
      </div>

      {/* Filters */}
      <div style={{display:'flex',gap:6,marginBottom:18}}>
        {[['all','All'],['confirmed','Confirmed'],['pending','Pending'],['completed','Completed'],['cancelled','Cancelled']].map(([v,l])=>(
          <button key={v} className={`filter-pill ${filterStatus===v?'active':''}`} onClick={()=>setFilterStatus(v)}>{l}</button>
        ))}
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">All Appointments</div><span className="badge badge-teal">{displayAppts.length} records</span></div>
        {loading?<div className="loading-center"><div className="spinner"/></div>:(
          <div className="tbl-wrap"><table>
            <thead><tr><th>#</th><th>Doctor</th><th>Specialization</th><th>Date & Time</th><th>Type</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {displayAppts.map((a,i)=>(
                <tr key={a._id}>
                  <td style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'.72rem',color:'var(--slate-400)'}}>#{String(i+1).padStart(3,'0')}</td>
                  <td><div className="flex-center">
                    <div className="avatar-sm" style={{width:28,height:28,fontSize:10}}>{(a.doctor?.name||'Dr').slice(0,2).toUpperCase()}</div>
                    <div><div style={{fontWeight:600,fontSize:'.88rem'}}>{a.doctor?.name||'Doctor'}</div></div>
                  </div></td>
                  <td style={{fontSize:'.8rem',color:'var(--indigo-600)',fontWeight:600}}>{a.doctorProfile?.specialization||'—'}</td>
                  <td style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'.78rem'}}>{new Date(a.date).toLocaleDateString()} {a.timeSlot}</td>
                  <td><span className={`badge ${a.type==='video'?'badge-violet':a.type==='phone'?'badge-blue':'badge-teal'}`} style={{textTransform:'capitalize'}}>{a.type}</span></td>
                  <td style={{fontSize:'.8rem',color:'var(--slate-500)',maxWidth:140,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{a.reason||'—'}</td>
                  <td><span className={`badge ${sBadge(a.status)}`} style={{textTransform:'capitalize'}}>{a.status}</span></td>
                  <td><div style={{display:'flex',gap:5,flexWrap:'wrap'}}>
                    <button className="btn btn-outline btn-sm" onClick={()=>setViewModal(a)}>View</button>
                    {['pending','confirmed'].includes(a.status)&&<>
                      <button className="btn btn-ghost btn-sm" style={{background:'#EDE9FE',color:'#7C3AED',border:'1px solid #C4B5FD'}} onClick={()=>{setReschedModal(a);setRform({date:'',timeSlot:'',reason:a.reason||''});}}>Reschedule</button>
                      <button className="btn btn-danger btn-sm" onClick={()=>cancel(a._id)}>Cancel</button>
                    </>}
                  </div></td>
                </tr>
              ))}
              {displayAppts.length===0&&<tr><td colSpan={8} style={{textAlign:'center',padding:36,color:'var(--slate-400)'}}>No appointments found.</td></tr>}
            </tbody>
          </table></div>
        )}
      </div>

      {/* ─── BOOK APPOINTMENT MODAL ─── */}
      {modal&&(
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
          <div className="modal" style={{maxWidth:560}}>
            <div className="modal-header"><div className="modal-title">📅 Book Appointment</div><button className="modal-close" onClick={()=>setModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group"><label className="form-label">Select Doctor *</label>
                <select className="form-control" value={form.doctorId} onChange={e=>setForm(p=>({...p,doctorId:e.target.value,timeSlot:''}))}>
                  <option value="">— Choose Doctor —</option>
                  {doctors.map(d=><option key={d._id} value={d.user?._id}>{d.user?.name} — {d.specialization} (₹{d.consultationFee})</option>)}
                </select>
              </div>
              <div className="form-grid-2">
                <div className="form-group"><label className="form-label">Date *</label>
                  <input type="date" className="form-control" min={today} value={form.date} onChange={e=>setForm(p=>({...p,date:e.target.value,timeSlot:''}))} />
                </div>
                <div className="form-group"><label className="form-label">Consultation Type</label>
                  <select className="form-control" value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))}>
                    <option value="in-person">🏥 In-Person</option><option value="video">📹 Video Call</option><option value="phone">📞 Phone Call</option>
                  </select>
                </div>
              </div>
              {slots.length>0&&(
                <div className="form-group"><label className="form-label">Available Time Slots</label>
                  <div className="time-slots">{slots.map(s=>(
                    <div key={s.slot} className={`ts ${!s.available?'unavailable':''} ${form.timeSlot===s.slot?'selected':''}`} onClick={()=>s.available&&setForm(p=>({...p,timeSlot:s.slot}))}>{s.slot}</div>
                  ))}</div>
                </div>
              )}
              {form.doctorId&&form.date&&slots.length===0&&<div style={{padding:12,background:'var(--bg)',borderRadius:10,fontSize:'.82rem',color:'var(--slate-500)',marginBottom:14,textAlign:'center'}}>Loading available slots…</div>}
              <div className="form-group"><label className="form-label">Reason for Visit</label>
                <textarea className="form-control" rows={2} value={form.reason} onChange={e=>setForm(p=>({...p,reason:e.target.value}))} placeholder="Brief description of your concern…" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={book} disabled={bookLoading}>{bookLoading?'⏳ Booking…':'✅ Confirm Appointment'}</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── RESCHEDULE MODAL ─── */}
      {reschedModal&&(
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setReschedModal(null)}>
          <div className="modal" style={{maxWidth:520}}>
            <div className="modal-header" style={{background:'linear-gradient(135deg,#4c1d95,#7c3aed)',color:'white',borderRadius:'24px 24px 0 0'}}>
              <div>
                <div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.2rem',fontWeight:700}}>🔄 Reschedule Appointment</div>
                <div style={{fontSize:'.78rem',opacity:.85,marginTop:3}}>With {reschedModal.doctor?.name} • {reschedModal.doctorProfile?.specialization}</div>
              </div>
              <button style={{background:'rgba(255,255,255,.2)',border:'none',color:'white',width:32,height:32,borderRadius:'50%',cursor:'pointer',fontSize:16}} onClick={()=>setReschedModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              {/* Current appointment info */}
              <div style={{background:'var(--rose-100)',border:'1px solid #FECDD3',borderRadius:12,padding:'12px 14px',marginBottom:16,display:'flex',gap:10,alignItems:'center'}}>
                <span style={{fontSize:20}}>📅</span>
                <div style={{fontSize:'.82rem'}}>
                  <div style={{fontWeight:700,color:'var(--rose-500)'}}>Current Appointment</div>
                  <div style={{color:'var(--slate-600)'}}>{new Date(reschedModal.date).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})} at {reschedModal.timeSlot}</div>
                </div>
              </div>
              <div className="form-group"><label className="form-label">New Date *</label>
                <input type="date" className="form-control" min={today} value={rform.date} onChange={e=>setRform(p=>({...p,date:e.target.value,timeSlot:''}))} />
              </div>
              {slots.length>0&&(
                <div className="form-group"><label className="form-label">Available Slots</label>
                  <div className="time-slots">{slots.map(s=>(
                    <div key={s.slot} className={`ts ${!s.available?'unavailable':''} ${rform.timeSlot===s.slot?'selected':''}`} onClick={()=>s.available&&setRform(p=>({...p,timeSlot:s.slot}))}>{s.slot}</div>
                  ))}</div>
                </div>
              )}
              {rform.date&&slots.length===0&&<div style={{padding:10,textAlign:'center',fontSize:'.82rem',color:'var(--slate-500)'}}>Loading slots…</div>}
              <div className="form-group"><label className="form-label">Reason for Change (optional)</label>
                <textarea className="form-control" rows={2} value={rform.reason} onChange={e=>setRform(p=>({...p,reason:e.target.value}))} placeholder="Why are you rescheduling?" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={()=>setReschedModal(null)}>Keep Current</button>
              <button className="btn btn-primary" style={{background:'linear-gradient(135deg,#7c3aed,#4c1d95)'}} onClick={reschedule} disabled={bookLoading}>{bookLoading?'⏳ Processing…':'🔄 Confirm Reschedule'}</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── VIEW DETAILS MODAL ─── */}
      {viewModal&&(
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setViewModal(null)}>
          <div className="modal" style={{maxWidth:500}}>
            <div className="modal-header"><div className="modal-title">📋 Appointment Details</div><button className="modal-close" onClick={()=>setViewModal(null)}>✕</button></div>
            <div className="modal-body">
              {/* Doctor info */}
              <div style={{display:'flex',alignItems:'center',gap:14,padding:'14px',background:'var(--indigo-50)',border:'1px solid var(--indigo-100)',borderRadius:12,marginBottom:16}}>
                <div className="avatar-sm" style={{width:50,height:50,fontSize:17,flexShrink:0}}>{(viewModal.doctor?.name||'Dr').slice(0,2).toUpperCase()}</div>
                <div>
                  <div style={{fontWeight:700,fontSize:'1rem'}}>{viewModal.doctor?.name||'Doctor'}</div>
                  <div style={{color:'var(--indigo-600)',fontSize:'.82rem',fontWeight:600}}>{viewModal.doctorProfile?.specialization||'Specialist'}</div>
                  <div style={{fontSize:'.72rem',color:'var(--slate-500)',marginTop:2}}>Consultation Fee: ₹{viewModal.doctorProfile?.consultationFee||500}</div>
                </div>
                <span className={`badge ${sBadge(viewModal.status)}`} style={{marginLeft:'auto',textTransform:'capitalize'}}>{viewModal.status}</span>
              </div>
              {/* Details grid */}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14}}>
                {[['Date',new Date(viewModal.date).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'})],
                  ['Time',viewModal.timeSlot||'—'],
                  ['Type',viewModal.type?.charAt(0).toUpperCase()+viewModal.type?.slice(1)||'In-Person'],
                  ['Payment Status',viewModal.isPaid?'Paid':'Pending'],
                ].map(([k,v])=>(
                  <div key={k} style={{background:'var(--bg)',padding:'10px 13px',borderRadius:9,border:'1px solid var(--border)'}}>
                    <div style={{fontSize:'.66rem',textTransform:'uppercase',letterSpacing:'.07em',color:'var(--slate-400)',fontWeight:700,marginBottom:3}}>{k}</div>
                    <strong style={{fontSize:'.85rem'}}>{v}</strong>
                  </div>
                ))}
              </div>
              {viewModal.reason&&<div style={{marginBottom:12,padding:'12px 14px',background:'var(--bg)',border:'1px solid var(--border)',borderRadius:10}}>
                <div style={{fontSize:'.68rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.06em',color:'var(--slate-400)',marginBottom:5}}>Reason</div>
                <p style={{fontSize:'.88rem',color:'var(--slate-700)'}}>{viewModal.reason}</p>
              </div>}
              {viewModal.notes&&<div style={{marginBottom:12,padding:'12px 14px',background:'var(--indigo-50)',border:'1px solid var(--indigo-100)',borderRadius:10}}>
                <div style={{fontSize:'.68rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.06em',color:'var(--indigo-600)',marginBottom:5}}>Doctor Notes</div>
                <p style={{fontSize:'.88rem'}}>{viewModal.notes}</p>
              </div>}
              {viewModal.prescription&&<div style={{padding:'12px 14px',background:'#FFF7ED',border:'1px solid #FED7AA',borderRadius:10}}>
                <div style={{fontSize:'.68rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.06em',color:'#EA580C',marginBottom:5}}>💊 Prescription</div>
                <p style={{fontSize:'.88rem'}}>{viewModal.prescription}</p>
              </div>}
              {viewModal.type==='video'&&viewModal.status==='confirmed'&&(
                <div style={{marginTop:14,padding:'12px 14px',background:'var(--violet-100)',border:'1px solid #C4B5FD',borderRadius:10,textAlign:'center'}}>
                  <div style={{fontWeight:700,marginBottom:6,color:'var(--violet-500)'}}>📹 Video Consultation</div>
                  <button className="btn btn-primary" style={{background:'linear-gradient(135deg,#7c3aed,#6d28d9)'}} onClick={()=>toast.success('🎥 Opening video consultation room…')}>Join Video Call</button>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={()=>setViewModal(null)}>Close</button>
              {['pending','confirmed'].includes(viewModal.status)&&<>
                <button className="btn btn-outline" style={{borderColor:'#C4B5FD',color:'var(--violet-500)'}} onClick={()=>{setViewModal(null);setReschedModal(viewModal);setRform({date:'',timeSlot:'',reason:viewModal.reason||''});}}>🔄 Reschedule</button>
                <button className="btn btn-danger" onClick={()=>{cancel(viewModal._id);setViewModal(null);}}>Cancel</button>
              </>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
