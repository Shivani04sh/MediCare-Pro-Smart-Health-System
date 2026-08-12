import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function FindDoctors({ setTitle }) {
  const { API } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [spec, setSpec] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewDoc, setViewDoc] = useState(null);

  useEffect(() => { setTitle?.('Find Doctors'); }, []);
  useEffect(() => {
    setLoading(true);
    const q = spec ? `?specialization=${spec}` : '';
    API.get(`/doctors${q}`).then(r => setDoctors(r.data.data || [])).catch(() => setDoctors([])).finally(() => setLoading(false));
  }, [spec]);

  const specs = ['Cardiology','Neurology','Dermatology','Orthopedics','Pediatrics','Gynecology','General Medicine','ENT','Ophthalmology'];

  return (
    <div className="page">
      <div className="flex-between page-header mb-6">
        <div><h2>Find Doctors</h2><p>Expert specialists available for consultation</p></div>
      </div>

      <div className="card mb-6">
        <div className="card-body" style={{ padding:'16px 20px' }}>
          <div className="form-grid-3">
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Specialization</label>
              <select className="form-control" value={spec} onChange={e => setSpec(e.target.value)}>
                <option value="">All Specializations</option>
                {specs.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Availability</label>
              <select className="form-control"><option>Any Day</option><option>Today</option><option>This Week</option></select>
            </div>
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Experience</label>
              <select className="form-control"><option>Any</option><option>5+ Years</option><option>10+ Years</option><option>15+ Years</option></select>
            </div>
          </div>
        </div>
      </div>

      {loading ? <div className="loading-center"><div className="spinner"></div></div> : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:20 }}>
          {doctors.map(doc => (
            <div key={doc._id} className="doc-card" style={{ '--doc-color': doc.gradient?.split(',')[0].replace('linear-gradient(135deg,','') || 'var(--indigo-500)' }}>
              <div className="doc-av" style={{ background: doc.gradient || 'linear-gradient(135deg,#0d9488,#0ea5e9)' }}>
                {doc.user?.name?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() || 'Dr'}
                {doc.isAvailable && <div className="doc-online-dot"></div>}
              </div>
              <div className="doc-name">{doc.user?.name}</div>
              <div className="doc-spec">{doc.specialization}</div>
              <div className="doc-exp">{doc.experience} yrs experience</div>
              <div style={{ display:'flex', alignItems:'center', gap:5, margin:'9px 0' }}>
                <span style={{ color:'var(--amber-400)', fontSize:12 }}>{'★'.repeat(Math.floor(doc.rating))}{'☆'.repeat(5-Math.floor(doc.rating))}</span>
                <span style={{ fontSize:'.78rem', fontWeight:700, color:'var(--slate-700)' }}>{doc.rating}</span>
                <span style={{ fontSize:'.7rem', color:'var(--slate-400)' }}>({doc.totalPatients?.toLocaleString()}+ pts)</span>
              </div>
              <div className="doc-tags">{(doc.tags||[]).slice(0,3).map(t => <span key={t} className="doc-tag">{t}</span>)}</div>
              <div style={{ display:'flex', gap:8 }}>
                <button className="btn btn-primary btn-sm" style={{ flex:1, justifyContent:'center' }} onClick={() => navigate('/patient/appointments')}>📅 Book</button>
                <button className="btn btn-outline btn-sm" onClick={() => setViewDoc(doc)}>👁️ View</button>
              </div>
            </div>
          ))}
          {doctors.length === 0 && <div style={{ gridColumn:'1/-1', textAlign:'center', padding:48, color:'var(--slate-400)' }}><div style={{ fontSize:42, marginBottom:12 }}>🔍</div><p>No doctors found. Try a different specialization.</p></div>}
        </div>
      )}
      {viewDoc && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget&&setViewDoc(null)}>
          <div className="modal" style={{maxWidth:480}}>
            <div className="modal-header">
              <div className="modal-title">👨‍⚕️ Doctor Profile</div>
              <button className="modal-close" onClick={() => setViewDoc(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{display:'flex',gap:16,padding:'16px',background:'var(--indigo-50)',border:'1.5px solid var(--indigo-100)',borderRadius:14,marginBottom:16}}>
                <div style={{width:64,height:64,borderRadius:18,background:viewDoc.gradient||'linear-gradient(135deg,#4f46e5,#7c3aed)',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:700,fontSize:22,flexShrink:0}}>
                  {viewDoc.user?.name?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()||'Dr'}
                </div>
                <div style={{flex:1}}>
                  <div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.15rem',fontStyle:'italic'}}>{viewDoc.user?.name}</div>
                  <div style={{color:'var(--indigo-600)',fontWeight:600,fontSize:'.85rem',marginTop:2}}>{viewDoc.specialization}</div>
                  <div style={{display:'flex',alignItems:'center',gap:6,marginTop:6}}>
                    <span style={{color:'var(--amber-400)'}}>{'★'.repeat(Math.floor(viewDoc.rating||4))}{'☆'.repeat(5-Math.floor(viewDoc.rating||4))}</span>
                    <span style={{fontWeight:700,fontFamily:'IBM Plex Mono,monospace',fontSize:'.82rem'}}>{viewDoc.rating||4.8}</span>
                    {viewDoc.isAvailable && <span className="badge badge-green" style={{marginLeft:4}}>● Available</span>}
                  </div>
                </div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14}}>
                {[['Experience',`${viewDoc.experience||10} years`],['Patients Treated',(viewDoc.totalPatients||200).toLocaleString()+'+'],['Consultation Fee',`₹${viewDoc.consultationFee||500}`],['Department',viewDoc.department||viewDoc.specialization]].map(([k,v])=>(
                  <div key={k} style={{background:'var(--bg)',padding:'10px 13px',borderRadius:9,border:'1px solid var(--border)'}}>
                    <div style={{fontSize:'.64rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--warm-400)',marginBottom:3}}>{k}</div>
                    <strong style={{fontSize:'.85rem'}}>{v}</strong>
                  </div>
                ))}
              </div>
              {viewDoc.bio && <div style={{padding:'12px 14px',background:'var(--bg)',border:'1px solid var(--border)',borderRadius:10,fontSize:'.85rem',color:'var(--slate-700)',marginBottom:10}}>
                <strong style={{display:'block',marginBottom:5,fontSize:'.7rem',textTransform:'uppercase',letterSpacing:'.08em',color:'var(--indigo-600)'}}>About</strong>
                {viewDoc.bio}
              </div>}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setViewDoc(null)}>Close</button>
              <button className="btn btn-primary" onClick={() => { navigate('/patient/appointments'); setViewDoc(null); }}>📅 Book Appointment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
