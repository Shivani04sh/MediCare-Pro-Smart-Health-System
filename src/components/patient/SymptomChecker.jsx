import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { SYMPTOMS, SYM_CATS, SPECIALIST_COLORS } from '../../utils/symptomData';

const STEPS = ['Patient Info', 'Select Symptoms', 'Severity & Duration', 'AI Results'];

export default function SymptomChecker({ setTitle }) {
  const { API, user, profile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep]             = useState(0);
  const [selSymptoms, setSelSymptoms] = useState(new Set());
  const [cat, setCat]               = useState('all');
  const [severity, setSeverity]     = useState(4);
  const [duration, setDuration]     = useState('1 – 3 days');
  const [onset, setOnset]           = useState('gradual');
  const [notes, setNotes]           = useState('');
  const [results, setResults]       = useState(null);
  const [loading, setLoading]       = useState(false);
  const [history, setHistory]       = useState([]);
  const [age, setAge]               = useState(profile?.dateOfBirth ? Math.floor((Date.now() - new Date(profile.dateOfBirth)) / 31557600000) : 30);
  const [gender, setGender]         = useState(profile?.gender || 'male');

  useEffect(() => { setTitle('Symptom Checker'); }, []);
  useEffect(() => {
    API.get('/symptoms/history').then(r => setHistory(r.data.data || [])).catch(() => {});
  }, []);

  const filtered = cat === 'all' ? SYMPTOMS : SYMPTOMS.filter(s => s.cat === cat);

  const toggle = (label) => {
    const s = new Set(selSymptoms);
    s.has(label) ? s.delete(label) : s.add(label);
    setSelSymptoms(s);
  };

  const sevLabel = v => {
    if (v <= 2) return { text:'Minimal', color:'var(--emerald-500)' };
    if (v <= 4) return { text:'Mild', color:'var(--indigo-600)' };
    if (v <= 6) return { text:'Moderate', color:'var(--amber-500)' };
    if (v <= 8) return { text:'Significant', color:'var(--amber-600)' };
    return { text:'Severe', color:'var(--rose-500)' };
  };

  const analyze = async () => {
    if (selSymptoms.size === 0) { toast.error('Select at least one symptom'); return; }
    setLoading(true);
    try {
      const { data } = await API.post('/symptoms/analyze', {
        symptoms: [...selSymptoms], severity, duration, onset,
        additionalNotes: notes, age, gender,
      });
      setResults(data.data);
      setStep(3);
      toast.success('🔬 AI analysis complete!');
      // refresh history
      API.get('/symptoms/history').then(r => setHistory(r.data.data || [])).catch(() => {});
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed');
    } finally { setLoading(false); }
  };

  const sl = sevLabel(severity);

  return (
    <div className="page">
      <div className="page-header mb-6">
        <h2>AI Symptom Checker</h2>
        <p>Describe your symptoms and our AI will suggest possible conditions and the right specialists.</p>
      </div>

      {/* Step Tracker */}
      <div style={{ background:'white', border:'1px solid var(--border)', borderRadius:16, padding:'18px 28px', marginBottom:24, display:'flex', alignItems:'center', boxShadow:'var(--shadow-xs)' }}>
        {STEPS.map((s, i) => (
          <div key={i} style={{ display:'flex', alignItems:'center', flex: i < STEPS.length - 1 ? 1 : 0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, cursor: i < step ? 'pointer' : 'default' }} onClick={() => i < step && setStep(i)}>
              <div style={{ width:32, height:32, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'.75rem', fontWeight:800, flexShrink:0, background: i < step ? 'var(--emerald-500)' : i === step ? 'var(--indigo-500)' : 'var(--bg)', color: i <= step ? 'white' : 'var(--slate-400)', border: `2px solid ${i <= step ? 'transparent' : 'var(--border)'}`, boxShadow: i === step ? 'var(--shadow-teal-sm)' : 'none' }}>
                {i < step ? '✓' : i + 1}
              </div>
              <div>
                <div style={{ fontSize:'.78rem', fontWeight:700, color: i === step ? 'var(--slate-800)' : 'var(--slate-500)' }}>{s}</div>
              </div>
            </div>
            {i < STEPS.length - 1 && <div style={{ flex:1, height:2, background: i < step ? 'var(--indigo-300)' : 'var(--border)', margin:'0 14px' }}></div>}
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 400px', gap:26, alignItems:'start' }}>
        {/* LEFT */}
        <div>
          {/* STEP 0 - Info */}
          {step === 0 && (
            <div className="card mb-4">
              <div className="card-header"><div className="card-title">👤 Patient Information</div></div>
              <div className="card-body">
                <div className="form-grid-2" style={{ marginBottom:16 }}>
                  <div className="form-group" style={{ marginBottom:0 }}>
                    <label className="form-label">Age</label>
                    <input type="number" className="form-control" value={age} onChange={e => setAge(Number(e.target.value))} min="1" max="120" />
                  </div>
                  <div className="form-group" style={{ marginBottom:0 }}>
                    <label className="form-label">Gender</label>
                    <select className="form-control" value={gender} onChange={e => setGender(e.target.value)}>
                      <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }} onClick={() => setStep(1)}>Continue →</button>
              </div>
            </div>
          )}

          {/* STEP 1 - Symptoms */}
          {step === 1 && (
            <div className="card mb-4">
              <div className="card-header">
                <div className="card-title">🩺 Select Your Symptoms</div>
                <span style={{ background:'var(--indigo-50)', color:'var(--indigo-700)', border:'1px solid var(--indigo-100)', padding:'4px 12px', borderRadius:20, fontSize:'.75rem', fontWeight:700 }}>{selSymptoms.size} selected</span>
              </div>
              <div className="card-body">
                {/* Category Filter */}
                <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:16 }}>
                  {SYM_CATS.map(c => (
                    <div key={c.id} onClick={() => setCat(c.id)} style={{ display:'flex', alignItems:'center', gap:6, padding:'6px 13px', borderRadius:30, cursor:'pointer', border:`1.5px solid ${cat === c.id ? 'var(--indigo-500)' : 'var(--border)'}`, background: cat === c.id ? 'var(--indigo-500)' : 'white', color: cat === c.id ? 'white' : 'var(--slate-600)', fontSize:'.77rem', fontWeight:600, transition:'all .18s', boxShadow: cat === c.id ? 'var(--shadow-teal-sm)' : 'none' }}>
                      <span>{c.icon}</span>{c.label}
                    </div>
                  ))}
                </div>

                <div className="sym-grid">
                  {filtered.map(s => (
                    <div key={s.label} className={`sym-chip ${selSymptoms.has(s.label) ? 'selected' : ''}`} onClick={() => toggle(s.label)}>
                      <span style={{ fontSize:15 }}>{s.icon}</span>
                      <span>{s.label}</span>
                      <div className="sym-check">{selSymptoms.has(s.label) ? '✓' : ''}</div>
                    </div>
                  ))}
                </div>

                {/* Selected display */}
                <div style={{ marginTop:16 }}>
                  <label className="form-label">Selected Symptoms</label>
                  <div style={{ minHeight:48, background:'var(--bg)', borderRadius:10, border:'1.5px dashed var(--border)', padding:'10px 14px', display:'flex', flexWrap:'wrap', gap:7, alignItems:'center' }}>
                    {selSymptoms.size === 0 ? <span style={{ fontSize:'.78rem', color:'var(--slate-400)' }}>No symptoms selected yet…</span> :
                      [...selSymptoms].map(s => (
                        <div key={s} className="sel-tag">
                          {SYMPTOMS.find(x => x.label === s)?.icon || '•'} {s}
                          <span style={{ cursor:'pointer', opacity:.7, fontSize:10 }} onClick={() => toggle(s)}>✕</span>
                        </div>
                      ))}
                  </div>
                </div>

                <div style={{ display:'flex', gap:10, marginTop:16 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => setStep(0)}>← Back</button>
                  <button className="btn btn-primary" style={{ flex:1, justifyContent:'center' }} onClick={() => { if (!selSymptoms.size) { toast.error('Select at least one symptom'); return; } setStep(2); }}>Continue →</button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 - Severity */}
          {step === 2 && (
            <div className="card mb-4">
              <div className="card-header"><div className="card-title">⚖️ Severity & Duration</div></div>
              <div className="card-body">
                <div className="form-group">
                  <label className="form-label">Pain / Discomfort Level</label>
                  <div style={{ height:8, borderRadius:4, background:'linear-gradient(90deg,#34D399,#F59E0B,#F43F5E)', position:'relative', marginBottom:8 }}>
                    <input type="range" min={1} max={10} value={severity} onChange={e => setSeverity(Number(e.target.value))} style={{ WebkitAppearance:'none', appearance:'none', width:'100%', height:8, background:'transparent', position:'absolute', top:0, outline:'none', cursor:'pointer' }} />
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:'.7rem', color:'var(--slate-400)', fontWeight:600, marginBottom:10 }}>
                    <span>1 — Minimal</span><span>5 — Moderate</span><span>10 — Severe</span>
                  </div>
                  <div style={{ textAlign:'center', fontWeight:700, fontSize:'.95rem', color:sl.color }}>Level {severity} — {sl.text}</div>
                </div>

                <div className="form-group">
                  <label className="form-label">Duration</label>
                  <select className="form-control" value={duration} onChange={e => setDuration(e.target.value)}>
                    {['Less than 24 hours','1 – 3 days','4 – 7 days','1 – 2 weeks','More than 2 weeks','Chronic / Recurring'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Onset Type</label>
                  <div style={{ display:'flex', gap:10 }}>
                    {[['sudden','Sudden'],['gradual','Gradual'],['recurring','Recurring']].map(([v,l]) => (
                      <label key={v} style={{ flex:1, display:'flex', alignItems:'center', gap:8, padding:'10px 14px', border:`1.5px solid ${onset===v?'var(--indigo-500)':'var(--border)'}`, borderRadius:10, cursor:'pointer', background: onset===v?'var(--indigo-50)':'white', fontSize:'.85rem', fontWeight:500 }}>
                        <input type="radio" name="onset" value={v} checked={onset===v} onChange={() => setOnset(v)} style={{ accentColor:'var(--indigo-500)' }} /> {l}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Additional Notes (optional)</label>
                  <textarea className="form-control" rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any other details about your condition, history, current medications…" />
                </div>

                <div style={{ display:'flex', gap:10 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => setStep(1)}>← Back</button>
                  <button className="btn btn-primary" style={{ flex:1, justifyContent:'center' }} onClick={analyze} disabled={loading}>
                    {loading ? '⏳ Analyzing…' : '🤖 Analyze with AI'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 - Complete */}
          {step === 3 && (
            <div className="card mb-4">
              <div className="card-header"><div className="card-title">✅ Analysis Complete</div>
                <button className="btn btn-outline btn-sm" onClick={() => { setStep(0); setSelSymptoms(new Set()); setResults(null); }}>New Check</button>
              </div>
              <div className="card-body">
                <div style={{ display:'flex', flexWrap:'wrap', gap:7, marginBottom:14 }}>
                  {[...selSymptoms].map(s => <div key={s} className="sel-tag">{SYMPTOMS.find(x=>x.label===s)?.icon||'•'} {s}</div>)}
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, fontSize:'.82rem', padding:'12px 0', borderTop:'1px solid var(--border)', borderBottom:'1px solid var(--border)', marginBottom:14 }}>
                  <div><span style={{ color:'var(--slate-400)', fontSize:'.7rem', display:'block' }}>Severity</span><strong style={{ color:sl.color }}>Level {severity} — {sl.text}</strong></div>
                  <div><span style={{ color:'var(--slate-400)', fontSize:'.7rem', display:'block' }}>Duration</span><strong>{duration}</strong></div>
                  <div><span style={{ color:'var(--slate-400)', fontSize:'.7rem', display:'block' }}>Onset</span><strong style={{ textTransform:'capitalize' }}>{onset}</strong></div>
                </div>
                <div style={{ padding:'12px 14px', background:'#FFFBEB', border:'1px solid #FDE68A', borderRadius:10, fontSize:'.78rem', color:'var(--amber-600)', display:'flex', gap:10, alignItems:'flex-start' }}>
                  <span>⚠️</span><span><strong>Disclaimer:</strong> This AI tool is for informational purposes only. Always consult a qualified medical professional for accurate diagnosis.</span>
                </div>
              </div>
            </div>
          )}

          {/* History */}
          <div className="card">
            <div className="card-header"><div className="card-title">📋 Past Symptom Checks</div></div>
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>Date</th><th>Symptoms</th><th>Top Result</th></tr></thead>
                <tbody>
                  {history.length > 0 ? history.slice(0, 5).map(h => (
                    <tr key={h._id}>
                      <td style={{ fontFamily:'IBM Plex Mono, monospace', fontSize:'.75rem' }}>{new Date(h.createdAt).toLocaleDateString()}</td>
                      <td style={{ fontSize:'.78rem' }}>{h.symptoms.slice(0,3).join(', ')}{h.symptoms.length > 3 ? '…' : ''}</td>
                      <td><span className="badge badge-amber">{h.predictions?.[0]?.disease || '—'}</span></td>
                    </tr>
                  )) : (
                    [['Feb 10','Fever, Cough, Fatigue','Influenza'],['Jan 22','Headache, Dizziness','Migraine'],['Dec 15','Chest Pain, Breathlessness','Monitored']].map(([d,s,p]) => (
                      <tr key={d}><td style={{ fontFamily:'IBM Plex Mono, monospace', fontSize:'.75rem' }}>{d}</td><td style={{ fontSize:'.78rem' }}>{s}</td><td><span className="badge badge-amber">{p}</span></td></tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
          {/* Placeholder or Results */}
          {!results ? (
            <div className="card">
              <div className="card-body" style={{ textAlign:'center', padding:'36px 24px' }}>
                <div style={{ fontSize:52, marginBottom:14, opacity:.45 }}>🩺</div>
                <h3 style={{ fontFamily:'DM Serif Display, serif', fontSize:'1.15rem', marginBottom:8, color:'var(--slate-700)' }}>Ready to Analyze</h3>
                <p style={{ fontSize:'.82rem', color:'var(--slate-400)', lineHeight:1.6, marginBottom:20 }}>Complete the steps on the left to get AI-powered condition predictions and specialist recommendations.</p>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                  {[['🎯','92% Accuracy','Symptom matching'],['⚡','Instant Results','Under 3 seconds'],['🧬','200+ Conditions','In our database'],['👨‍⚕️','Specialist Match','Auto-recommended']].map(([ic,t,s]) => (
                    <div key={t} style={{ background:'var(--indigo-50)', border:'1px solid var(--indigo-100)', borderRadius:10, padding:'13px', textAlign:'center' }}>
                      <div style={{ fontSize:22, marginBottom:4 }}>{ic}</div>
                      <div style={{ fontSize:'.74rem', fontWeight:700, color:'var(--indigo-700)' }}>{t}</div>
                      <div style={{ fontSize:'.67rem', color:'var(--slate-500)' }}>{s}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="card" style={{ overflow:'hidden' }}>
              <div style={{ background:'linear-gradient(135deg,var(--indigo-700),var(--indigo-800))', padding:'20px 22px', color:'white' }}>
                <h3 style={{ fontFamily:'DM Serif Display, serif', fontSize:'1.15rem', fontWeight:700, marginBottom:4 }}>🔬 AI Analysis Results</h3>
                <p style={{ fontSize:'.78rem', opacity:.85 }}>Analyzed {selSymptoms.size} symptoms · {results.predictions?.length} conditions found</p>
              </div>
              {results.predictions?.map((p, i) => {
                const barColors = ['#EF4444','#F59E0B','#14B8A6','#3B82F6','#10B981'];
                return (
                  <div key={i} style={{ padding:'16px 20px', borderBottom:'1px solid var(--border)', cursor:'pointer', transition:'background .15s' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                      <div style={{ fontWeight:700, fontSize:'.9rem', color:'var(--slate-900)' }}>{i===0?'⭐ ':''}{p.disease}</div>
                      <div style={{ fontFamily:'IBM Plex Mono, monospace', fontSize:'.85rem', fontWeight:700, color:barColors[i] }}>{p.probability}%</div>
                    </div>
                    <div className="res-bar-track"><div className="res-bar-fill" style={{ width:`${p.probability}%`, background:barColors[i] }}></div></div>
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:7 }}>
                      <span style={{ fontSize:'.68rem', fontWeight:700, padding:'2px 8px', borderRadius:10, background:p.bg, color:p.color }}>{p.label}</span>
                      <span style={{ fontSize:'.72rem', color:'var(--slate-500)' }}>👨‍⚕️ See {p.specialist}</span>
                    </div>
                  </div>
                );
              })}
              <div style={{ padding:'16px 20px', background:'var(--bg)', borderTop:'1px solid var(--border)' }}>
                <div style={{ display:'flex', gap:9 }}>
                  <button className="btn btn-primary btn-sm" style={{ flex:1, justifyContent:'center' }} onClick={() => navigate('/patient/appointments')}>📅 Book Appointment</button>
                  <button className="btn btn-outline btn-sm" style={{ flex:1, justifyContent:'center' }} onClick={() => navigate('/patient/doctors')}>👨‍⚕️ Find Specialist</button>
                </div>
              </div>
            </div>
          )}

          {/* Suggested Doctors */}
          {results?.suggestedDoctors?.length > 0 && (
            <div className="card">
              <div className="card-header"><div className="card-title">👨‍⚕️ Suggested Doctors</div><span className="badge badge-teal">Best Match</span></div>
              <div className="card-body" style={{ padding:0 }}>
                {results.suggestedDoctors.map((doc, i) => (
                  <div key={doc._id || i} style={{ padding:'14px 18px', borderBottom: i < results.suggestedDoctors.length - 1 ? '1px solid var(--border)' : 'none', display:'flex', alignItems:'center', gap:14 }}>
                    <div style={{ width:46, height:46, borderRadius:'50%', background: doc.gradient || 'linear-gradient(135deg,#0d9488,#0ea5e9)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:14, flexShrink:0 }}>
                      {doc.user?.name?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() || 'Dr'}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:700, fontSize:'.88rem', color:'var(--slate-900)' }}>{doc.user?.name || 'Doctor'}</div>
                      <div style={{ fontSize:'.74rem', color:'var(--indigo-600)', fontWeight:600 }}>{doc.specialization}</div>
                      <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:3 }}>
                        <span style={{ color:'var(--amber-400)', fontSize:11 }}>{'★'.repeat(Math.floor(doc.rating||4))}{'☆'.repeat(5-Math.floor(doc.rating||4))}</span>
                        <span style={{ fontSize:'.7rem', color:'var(--slate-500)' }}>{doc.rating || '4.5'} · {doc.totalPatients || 0}+ patients</span>
                      </div>
                    </div>
                    <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
                      <span style={{ fontSize:'.65rem', background:doc.isAvailable?'var(--emerald-100)':'var(--rose-100)', color:doc.isAvailable?'#059669':'var(--rose-500)', padding:'2px 8px', borderRadius:20, fontWeight:700 }}>
                        {doc.isAvailable ? '✓ Available' : 'Offline'}
                      </span>
                      <button className="btn btn-primary btn-sm" style={{ padding:'6px 12px', fontSize:'.72rem' }} onClick={() => navigate('/patient/appointments')}>Book</button>
                    </div>
                  </div>
                ))}
                {/* If no doctors from DB, show fallback suggestion based on top specialist */}
                {results.suggestedDoctors.length === 0 && results.predictions?.[0] && (
                  <div style={{ padding:'18px', textAlign:'center', color:'var(--slate-500)', fontSize:'.82rem' }}>
                    <div style={{ fontSize:32, marginBottom:8 }}>👨‍⚕️</div>
                    <p>Based on your symptoms, we recommend consulting a <strong style={{ color:'var(--indigo-600)' }}>{results.predictions[0].specialist}</strong>.</p>
                    <button className="btn btn-primary btn-sm" style={{ marginTop:12 }} onClick={() => navigate('/patient/doctors')}>Find Specialists</button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Show fallback specialist recommendation if no results yet */}
          {!results && (
            <div className="card">
              <div className="card-header"><div className="card-title">⚡ Quick Access</div></div>
              <div className="card-body" style={{ padding:'16px 18px', display:'flex', flexDirection:'column', gap:9 }}>
                {[['Cardiology','❤️ Cardiology'],['General Medicine','🏥 General Medicine'],['Neurology','🧠 Neurology'],['Dermatology','🦷 Dermatology']].map(([s,l]) => (
                  <button key={s} className="btn btn-ghost" style={{ justifyContent:'flex-start', gap:10, padding:'10px 14px' }} onClick={() => navigate('/patient/doctors')}>
                    {l}<span style={{ marginLeft:'auto', fontSize:'.72rem', color:'var(--indigo-600)' }}>Book →</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
