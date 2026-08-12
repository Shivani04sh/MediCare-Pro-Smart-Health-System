import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ParticleCard } from '../common/MagicBento';
import '../common/MagicBento.css';

export default function Dashboard({ setTitle }) {
  const { user, profile, API } = useAuth();
  const navigate = useNavigate();
  const [appts, setAppts] = useState([]);

  useEffect(() => { setTitle('Dashboard'); }, []);
  useEffect(() => {
    API.get('/appointments?status=confirmed').then(r => setAppts(r.data.data?.slice(0, 3) || [])).catch(() => {});
  }, []);

  const vitals = profile?.vitals || { heartRate: 72, bloodPressureSystolic: 118, bloodPressureDiastolic: 76, temperature: 98.4, spO2: 98 };
  const chartData = [2,1,3,2,1,4,2,3,1,2,3,1];
  const maxBar = Math.max(...chartData);

  const pendingBalance = 1980; // Total from appointments + invoices

  return (
    <div className="page">
      {/* Hero */}
      <div style={{ background:'linear-gradient(125deg,rgba(15,23,42,.98) 0%,rgba(51,65,85,.95) 45%,rgba(79,70,229,.92) 100%)', borderRadius:22, padding:'32px 38px', color:'white', marginBottom:22, position:'relative', overflow:'hidden', boxShadow:'0 20px 60px rgba(15,23,42,.28)' }}>
        <div style={{ position:'absolute', top:-60, right:-60, width:260, height:260, borderRadius:'50%', background:'rgba(255,255,255,.08)' }}></div>
        <div style={{ position:'absolute', bottom:-80, right:120, width:200, height:200, borderRadius:'50%', background:'rgba(255,255,255,.06)' }}></div>
        <div style={{ fontFamily:'DM Serif Display, serif', fontSize:'2rem', fontWeight:700, marginBottom:8, position:'relative', zIndex:1 }}>
          Good Morning, {user?.name?.split(' ')[0]} 👋
        </div>
        <p style={{ opacity:.88, fontSize:'.9rem', maxWidth:480, lineHeight:1.65, marginBottom:22, position:'relative', zIndex:1 }}>
          Your health metrics are looking great. Stay consistent with medications and don't miss upcoming appointments.
        </p>
        <div style={{ display:'flex', gap:12, position:'relative', zIndex:1 }}>
          <button style={{ background:'rgba(255,255,255,.15)', color:'#0DD9D7', padding:'11px 22px', borderRadius:10, fontWeight:700, border:'1px solid rgba(255,255,255,.16)', cursor:'pointer', fontSize:'.875rem', display:'flex', alignItems:'center', gap:7 }} onClick={() => navigate('/patient/symptoms')}>🔬 Check Symptoms</button>
          <button style={{ background:'rgba(255,255,255,.08)', color:'white', padding:'11px 22px', borderRadius:10, fontWeight:700, border:'1.5px solid rgba(255,255,255,.2)', cursor:'pointer', fontSize:'.875rem' }} onClick={() => navigate('/patient/appointments')}>📅 Book Appointment</button>
        </div>
        {/* Vitals pill */}
        <div style={{ position:'absolute', right:40, top:'50%', transform:'translateY(-50%)', background:'rgba(255,255,255,.15)', backdropFilter:'blur(10px)', border:'1px solid rgba(255,255,255,.25)', borderRadius:16, padding:'16px 22px', zIndex:1, display:'flex', flexDirection:'column', gap:11 }}>
          {[['❤️', `${vitals.heartRate} bpm`, 'Heart Rate'], ['🩸', `${vitals.bloodPressureSystolic}/${vitals.bloodPressureDiastolic}`, 'Blood Pressure'], ['💨', `${vitals.spO2}%`, 'SpO₂']].map(([ic, val, lbl]) => (
            <div key={lbl} style={{ display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ fontSize:17 }}>{ic}</span>
              <div>
                <div style={{ fontFamily:'IBM Plex Mono, monospace', fontWeight:700, fontSize:'.92rem' }}>{val}</div>
                <div style={{ fontSize:'.64rem', opacity:.72, textTransform:'uppercase', letterSpacing:'.05em' }}>{lbl}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pending Balance Warning */}
      {pendingBalance > 0 && (
        <ParticleCard enableTilt={false} enableMagnetism={false} clickEffect={true} particleCount={8} glowColor="0, 123, 255">
          <div style={{ background:'linear-gradient(135deg,rgba(79,70,229,.93),rgba(14,165,233,.9))', borderRadius:12, padding:'13px 18px', color:'white', marginBottom:16, display:'flex', alignItems:'center', justifyContent:'space-between', boxShadow:'0 18px 48px rgba(15,23,42,.18)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ fontSize:20 }}>💳</span>
              <div><div style={{ fontWeight:700, fontSize:'.9rem' }}>Pending Balance: ₹{pendingBalance.toLocaleString()}</div><div style={{ opacity:.82, fontSize:'.78rem' }}>2 appointments + 1 invoice pending payment</div></div>
            </div>
            <button style={{ background:'rgba(255,255,255,.1)', border:'1px solid rgba(255,255,255,.18)', color:'white', padding:'6px 14px', borderRadius:8, fontFamily:'DM Sans,sans-serif', fontSize:'.8rem', fontWeight:600, cursor:'pointer' }} onClick={() => navigate('/patient/billing')}>Pay Now →</button>
          </div>
        </ParticleCard>
      )}
      {/* Stats */}
      <div className="grid-4 mb-6">
        {[
          { icon:'📅', val:'3', lbl:'Upcoming Appointments', chg:'↑ 1 new', cls:'up', bg:'var(--indigo-50)', ic:'var(--indigo-600)' },
          { icon:'💊', val:'5', lbl:'Active Prescriptions',  chg:'2 refills needed', cls:'warn', bg:'#FEF3C7', ic:'var(--amber-600)' },
          { icon:'🧪', val:'2', lbl:'Pending Lab Reports',   chg:'Results awaited', cls:'down', bg:'var(--rose-100)', ic:'var(--rose-500)' },
          { icon:'📁', val:'24', lbl:'Health Records',       chg:'↑ Updated today', cls:'up', bg:'var(--blue-100)', ic:'var(--blue-500)' },
        ].map(s => (
          <ParticleCard key={s.lbl} enableTilt={true} enableMagnetism={true} clickEffect={true} particleCount={6} glowColor="0, 123, 255">
            <div className="stat-card" key={s.lbl}>
              <div className="sc-icon" style={{ background:s.bg, color:s.ic }}>{s.icon}</div>
              <div className="sc-val">{s.val}</div>
              <div className="sc-lbl">{s.lbl}</div>
              <div className={`sc-chg ${s.cls}`}>{s.chg}</div>
            </div>
          </ParticleCard>
        ))}
      </div>

      <div className="grid-2 mb-6">
        {/* Visit Chart */}
        <ParticleCard enableTilt={true} enableMagnetism={true} clickEffect={true} particleCount={6} glowColor="0, 123, 255">
          <div className="card">
            <div className="card-header"><div className="card-title">Visit History 2025</div><span className="badge badge-teal">Monthly</span></div>
            <div className="card-body">
              <div style={{ display:'flex', alignItems:'flex-end', gap:6, height:130, paddingTop:10 }}>
                {chartData.map((v,i) => (
                  <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center' }}>
                    <div title={`${v} visit${v>1?'s':''}`} className="visit-chart-bar" style={{ height:`${Math.max(8,(v/maxBar)*120)}px` }}></div>
                  </div>
                ))}
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', paddingTop:8 }}>
                {['J','F','M','A','M','J','J','A','S','O','N','D'].map(m => <span key={m} style={{ fontSize:'.65rem', color:'var(--slate-400)' }}>{m}</span>)}
              </div>
            </div>
          </div>
        </ParticleCard>

        {/* Vitals */}
        <ParticleCard enableTilt={true} enableMagnetism={true} clickEffect={true} particleCount={6} glowColor="0, 123, 255">
          <div className="card">
            <div className="card-header"><div className="card-title">My Vitals</div><span className="badge badge-green">All Normal</span></div>
            <div className="card-body">
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:14 }}>
                {[['❤️','#EF4444',vitals.heartRate,'bpm','Heart Rate'],['🩸','#EF4444',`${vitals.bloodPressureSystolic}/${vitals.bloodPressureDiastolic}`,'mmHg','BP'],['🌡️','#F59E0B',`${vitals.temperature}°`,'F','Temp'],['💨','#3B82F6',`${vitals.spO2}%`,'','SpO₂']].map(([ic,col,val,u,lbl]) => (
                  <div className="vital-card" key={lbl} style={{ '--vc-color':col }}>
                    <div style={{ fontSize:20, marginBottom:5 }}>{ic}</div>
                    <div className="vc-val">{val}</div>
                    <div className="vc-lbl">{lbl}</div>
                  </div>
                ))}
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, paddingTop:13, borderTop:'1px solid var(--border)', fontSize:'.8rem' }}>
                {[['Blood Group', profile?.bloodGroup || 'O+'], ['BMI', `${((profile?.weight||72)/((profile?.height||178)/100)**2).toFixed(1)} Normal`], ['Weight', `${profile?.weight||72} kg`]].map(([k,v]) => (
                  <div key={k} style={{ textAlign:'center' }}>
                    <div style={{ color:'var(--slate-400)', fontSize:'.68rem', marginBottom:3 }}>{k}</div>
                    <strong style={{ fontSize:'.82rem' }}>{v}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ParticleCard>
      </div>

      {/* Appointments + Medications */}
      <div className="grid-2">
        <ParticleCard enableTilt={true} enableMagnetism={true} clickEffect={true} particleCount={6} glowColor="0, 123, 255">
          <div className="card">
            <div className="card-header"><div className="card-title">Upcoming Appointments</div>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/patient/appointments')}>+ Book</button>
            </div>
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>Doctor</th><th>Date & Time</th><th>Status</th></tr></thead>
                <tbody>
                  {appts.length > 0 ? appts.map(a => (
                    <tr key={a._id}>
                      <td><div className="flex-center"><div className="avatar-sm" style={{ width:28, height:28, fontSize:10 }}>{a.doctor?.name?.slice(0,2).toUpperCase()}</div><div><div style={{ fontWeight:600, fontSize:'.85rem' }}>{a.doctor?.name}</div></div></div></td>
                      <td style={{ fontFamily:'IBM Plex Mono, monospace', fontSize:'.78rem' }}>{new Date(a.date).toLocaleDateString()} · {a.timeSlot}</td>
                      <td><span className={`badge ${a.status === 'confirmed' ? 'badge-green' : 'badge-amber'}`}>{a.status}</span></td>
                    </tr>
                  )) : (
                    [['Dr. R. Sharma','Feb 25 · 10:00 AM','Confirmed'],['Dr. P. Mehta','Mar 2 · 2:30 PM','Pending'],['Dr. A. Khan','Mar 8 · 11:15 AM','Confirmed']].map(([d,t,s]) => (
                      <tr key={d}><td><div style={{ fontWeight:600, fontSize:'.85rem' }}>{d}</div></td><td style={{ fontFamily:'IBM Plex Mono, monospace', fontSize:'.78rem', color:'var(--slate-600)' }}>{t}</td><td><span className={`badge ${s==='Confirmed'?'badge-green':'badge-amber'}`}>{s}</span></td></tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </ParticleCard>

        <ParticleCard enableTilt={true} enableMagnetism={true} clickEffect={true} particleCount={6} glowColor="0, 123, 255">
          <div className="card">
            <div className="card-header"><div className="card-title">Active Medications</div><span style={{ fontSize:'.8rem', color:'var(--indigo-600)', cursor:'pointer', fontWeight:600 }} onClick={() => navigate('/patient/pharmacy')}>View All →</span></div>
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>Medicine</th><th>Dosage</th><th>Days Left</th></tr></thead>
                <tbody>
                  {[['Metformin 500mg','1 tab × twice daily','badge-green','14 days'],['Atorvastatin 10mg','1 tab × nightly','badge-amber','5 days'],['Vitamin D3 1000IU','1 cap × daily','badge-green','30 days'],['Lisinopril 5mg','1 tab × daily','badge-rose','2 days']].map(([m,d,c,days]) => (
                    <tr key={m}><td><strong>{m}</strong></td><td style={{ fontSize:'.8rem' }}>{d}</td><td><span className={`badge ${c}`}>{days}</span></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </ParticleCard>
      </div>
    </div>
  );
}
