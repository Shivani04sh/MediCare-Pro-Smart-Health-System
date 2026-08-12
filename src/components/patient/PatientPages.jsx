import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

/* ────────────────────────────────────────────
   UTIL: download receipt as real printable HTML
──────────────────────────────────────────── */
function downloadReceipt(bill, userName) {
  const html = `<!DOCTYPE html><html><head><title>Receipt - ${bill.invoiceNumber}</title><style>
    *{margin:0;padding:0;box-sizing:border-box}body{font-family:'Segoe UI',sans-serif;background:#f7f8fc;padding:40px;color:#1e293b}
    .wrap{max-width:600px;margin:auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 8px 32px rgba(0,0,0,.12)}
    .head{background:linear-gradient(135deg,#0f766e,#0d9488);color:white;padding:32px 36px}
    .head h1{font-size:1.5rem;margin-bottom:4px}.head p{opacity:.85;font-size:.83rem}
    .badge{display:inline-block;background:rgba(255,255,255,.2);padding:4px 12px;border-radius:6px;font-size:.78rem;margin-top:10px;font-family:monospace}
    .body{padding:28px 36px}.meta{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:18px 0;padding:16px;background:#f0fdfa;border-radius:12px}
    .meta-item label{font-size:.65rem;text-transform:uppercase;letter-spacing:.1em;color:#64748b;font-weight:700;display:block;margin-bottom:3px}
    .meta-item span{font-size:.88rem;font-weight:600}hr{border:none;border-top:1px solid #e4e9f5;margin:16px 0}
    .row{display:flex;justify-content:space-between;padding:9px 0;font-size:.9rem;border-bottom:1px solid #f1f5f9}
    .row.ins{color:#10b981}.row.total{font-size:1.05rem;font-weight:700;color:#0d9488;border:none;padding-top:13px}
    .stamp{text-align:center;margin-top:22px;padding:16px;background:#f0fdf4;border:2px dashed #86efac;border-radius:12px}
    .stamp strong{color:#15803d;font-size:1.1rem;display:block;margin-bottom:4px}
    .footer{text-align:center;padding:14px 36px 26px;color:#94a3b8;font-size:.7rem}
    @media print{body{padding:0;background:white}.wrap{box-shadow:none;border-radius:0}}
  </style></head><body><div class="wrap">
    <div class="head"><h1>🏥 MediCare Pro</h1><p>Official Payment Receipt</p><div class="badge">${bill.invoiceNumber}</div></div>
    <div class="body">
      <div class="meta">
        <div class="meta-item"><label>Patient Name</label><span>${userName||'Patient'}</span></div>
        <div class="meta-item"><label>Payment Date</label><span>${new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'})}</span></div>
        <div class="meta-item"><label>Payment Time</label><span>${new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</span></div>
        <div class="meta-item"><label>Transaction ID</label><span>TXN-${Date.now().toString().slice(-8)}</span></div>
      </div>
      <hr/>
      <div class="row"><span>Service</span><span><strong>${bill.description}</strong></span></div>
      <div class="row"><span>Total Amount</span><span>₹${(bill.amount||0).toLocaleString('en-IN')}</span></div>
      ${bill.insuranceCovered?`<div class="row ins"><span>Insurance Coverage</span><span>- ₹${(bill.insuranceCovered||0).toLocaleString('en-IN')}</span></div>`:''}
      <div class="row total"><span>Net Amount Paid</span><span>₹${(bill.netPayable||bill.amount||0).toLocaleString('en-IN')}</span></div>
      <div class="stamp"><strong>✅ PAYMENT CONFIRMED</strong><span>Thank you for choosing MediCare Pro</span></div>
    </div>
    <div class="footer">MediCare Pro Hospital • billing@medicare.com • 1800-XXX-XXXX</div>
  </div><script>window.onload=()=>{window.print()}</script></body></html>`;
  const a = Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([html],{type:'text/html'})),download:`Receipt-${bill.invoiceNumber}.html`});
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  toast.success('📄 Receipt downloaded! Opening print dialog…');
}

/* ────────────────────────────────────────────
   UTIL: download lab report
──────────────────────────────────────────── */
function downloadLabReport(rep, userName) {
  const rows = (rep.results||[]).map(r=>`<tr>
    <td style="padding:11px 14px;font-weight:600">${r.parameter}</td>
    <td style="padding:11px 14px;font-family:monospace;font-weight:700;color:${r.status==='high'?'#ef4444':r.status==='low'?'#d97706':r.status==='borderline'?'#8b5cf6':'#10b981'}">${r.value} ${r.unit}</td>
    <td style="padding:11px 14px;color:#64748b">${r.referenceRange}</td>
    <td style="padding:11px 14px"><span style="padding:2px 8px;border-radius:10px;font-size:.7rem;font-weight:700;text-transform:uppercase;background:${r.status==='normal'?'#d1fae5':r.status==='high'?'#fee2e2':r.status==='low'?'#fef3c7':'#ede9fe'};color:${r.status==='normal'?'#059669':r.status==='high'?'#dc2626':r.status==='low'?'#d97706':'#7c3aed'}">${r.status}</span></td>
  </tr>`).join('');
  const html = `<!DOCTYPE html><html><head><title>${rep.testName} Report</title><style>
    *{margin:0;padding:0;box-sizing:border-box}body{font-family:'Segoe UI',sans-serif;background:#f7f8fc;padding:40px;color:#1e293b}
    .wrap{max-width:720px;margin:auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 8px 32px rgba(0,0,0,.12)}
    .head{background:linear-gradient(135deg,#0f766e,#0d9488);color:white;padding:30px 36px}
    .head h1{font-size:1.35rem;margin-bottom:5px}.head p{opacity:.85;font-size:.82rem}
    .body{padding:24px 36px}.meta{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:14px;background:#f0fdfa;border-radius:10px;margin-bottom:20px}
    .meta-item label{font-size:.64rem;text-transform:uppercase;letter-spacing:.08em;color:#64748b;font-weight:700;display:block;margin-bottom:2px}
    .meta-item span{font-size:.85rem;font-weight:600}
    table{width:100%;border-collapse:collapse}th{background:#f8fafc;padding:10px 14px;text-align:left;font-size:.68rem;text-transform:uppercase;letter-spacing:.08em;color:#64748b;border-bottom:2px solid #e4e9f5}
    tr{border-bottom:1px solid #f1f5f9}
    .disc{margin-top:18px;padding:12px 16px;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;font-size:.75rem;color:#92400e}
    .footer{text-align:center;padding:14px 36px 24px;color:#94a3b8;font-size:.68rem}
    @media print{body{padding:0;background:white}.wrap{box-shadow:none;border-radius:0}}
  </style></head><body><div class="wrap">
    <div class="head"><h1>🧪 ${rep.testName}</h1><p>${rep.labName||'City Diagnostics'} • ${new Date(rep.date||rep.createdAt||Date.now()).toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'})}</p></div>
    <div class="body"><div class="meta">
      <div class="meta-item"><label>Patient</label><span>${userName||'Patient'}</span></div>
      <div class="meta-item"><label>Ordered By</label><span>${rep.doctor?.name||'Doctor'}</span></div>
      <div class="meta-item"><label>Status</label><span style="color:#10b981">✓ READY</span></div>
    </div>
    <table><thead><tr><th>Parameter</th><th>Result</th><th>Reference Range</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="disc">⚠️ This report is for informational purposes only. Please consult your physician for proper interpretation.</div>
    </div><div class="footer">MediCare Pro Hospital • Digitally Generated</div>
  </div><script>window.onload=()=>window.print()</script></body></html>`;
  const a = Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([html],{type:'text/html'})),download:`LabReport-${rep.testName?.replace(/\s+/g,'-')}.html`});
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  toast.success('🧪 Lab report downloaded!');
}

const SAMPLE_LABS = [
  { _id:'l1', testName:'Complete Blood Count (CBC)', labName:'City Diagnostics', status:'ready', date:new Date('2025-02-20'), doctor:{name:'Dr. R. Sharma'}, results:[
    {parameter:'Hemoglobin',value:'14.2',unit:'g/dL',referenceRange:'13.5–17.5',status:'normal'},
    {parameter:'WBC Count',value:'11.2',unit:'×10³/µL',referenceRange:'4.5–11.0',status:'high'},
    {parameter:'Platelets',value:'245',unit:'×10³/µL',referenceRange:'150–400',status:'normal'},
    {parameter:'RBC',value:'5.1',unit:'×10⁶/µL',referenceRange:'4.7–6.1',status:'normal'},
    {parameter:'Hematocrit',value:'39%',unit:'%',referenceRange:'41–53%',status:'low'},
    {parameter:'MCV',value:'88',unit:'fL',referenceRange:'80–100',status:'normal'},
  ]},
  { _id:'l2', testName:'Lipid Profile', labName:'City Diagnostics', status:'ready', date:new Date('2025-02-20'), doctor:{name:'Dr. R. Sharma'}, results:[
    {parameter:'Total Cholesterol',value:'198',unit:'mg/dL',referenceRange:'<200',status:'borderline'},
    {parameter:'LDL Cholesterol',value:'135',unit:'mg/dL',referenceRange:'<130',status:'high'},
    {parameter:'HDL Cholesterol',value:'52',unit:'mg/dL',referenceRange:'>40',status:'normal'},
    {parameter:'Triglycerides',value:'140',unit:'mg/dL',referenceRange:'<150',status:'normal'},
    {parameter:'VLDL',value:'28',unit:'mg/dL',referenceRange:'2–30',status:'normal'},
  ]},
  { _id:'l3', testName:'HbA1c (Diabetes Test)', labName:'Apollo Diagnostics', status:'processing', date:new Date('2025-02-22'), doctor:{name:'Dr. A. Khan'}, results:[] },
];

const SAMPLE_BILLING = [
  {_id:'b1',invoiceNumber:'INV-2025-042',description:'Cardiology Consultation + ECG',createdAt:new Date('2025-02-20'),amount:2800,insuranceCovered:1960,netPayable:840,status:'unpaid'},
  {_id:'b2',invoiceNumber:'INV-2025-038',description:'Lab Tests – CBC + Lipid Profile',createdAt:new Date('2025-02-18'),amount:3500,insuranceCovered:1500,netPayable:2000,status:'unpaid'},
  {_id:'b3',invoiceNumber:'INV-2025-021',description:'Dermatology Consultation',createdAt:new Date('2025-01-15'),amount:1500,insuranceCovered:750,netPayable:750,status:'paid'},
  {_id:'b4',invoiceNumber:'INV-2025-009',description:'Pharmacy – Diabetes Medicines',createdAt:new Date('2025-01-05'),amount:1200,insuranceCovered:600,netPayable:600,status:'paid'},
];

/* ═══════════════════════════════════════════
   LAB REPORTS
═══════════════════════════════════════════ */
export function LabReports({setTitle}) {
  const {API,user} = useAuth();
  const [reports,setReports] = useState([]);
  const [viewReport,setViewReport] = useState(null);
  const [loading,setLoading] = useState(true);
  useEffect(() => {
    setTitle?.('Lab Reports');
    API.get('/patients/lab-reports').then(r=>setReports(r.data.data?.length?r.data.data:SAMPLE_LABS)).catch(()=>setReports(SAMPLE_LABS)).finally(()=>setLoading(false));
  },[]);
  const sCls = s=>({normal:'lab-normal',high:'lab-high',low:'lab-low',borderline:'lab-border'}[s]||'');
  const bCls = s=>({normal:'badge-green',high:'badge-rose',low:'badge-amber',borderline:'badge-violet'}[s]||'badge-gray');
  const cardBadge = res=>{
    if(!res?.length) return 'badge-amber';
    if(res.some(r=>r.status==='high'||r.status==='low')) return 'badge-rose';
    if(res.some(r=>r.status==='borderline')) return 'badge-amber';
    return 'badge-green';
  };
  const cardLabel = res=>{
    if(!res?.length) return 'Processing';
    if(res.some(r=>r.status==='high'||r.status==='low')) return 'Review Needed';
    if(res.some(r=>r.status==='borderline')) return 'Borderline';
    return 'All Normal';
  };
  if(loading) return <div className="loading-center"><div className="spinner"/></div>;
  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{marginBottom:0}}><h2>Lab Reports</h2><p>View, analyze and download your diagnostic results</p></div>
        <button className="btn btn-primary" onClick={()=>toast.success('📋 Test request sent to your doctor!')}>+ Request Test</button>
      </div>
      <div className="grid-4 mb-6">
        {[[`🧪`,'var(--indigo-50)','var(--indigo-600)',reports.length,'Total Tests'],
          ['✅','var(--emerald-100)','var(--emerald-500)',reports.filter(r=>r.status==='ready').length,'Reports Ready'],
          ['⏳','#FEF3C7','var(--amber-600)',reports.filter(r=>r.status==='processing').length,'Processing'],
          ['⚠️','var(--rose-100)','var(--rose-500)',reports.filter(r=>r.results?.some(x=>x.status==='high'||x.status==='low')).length,'Needs Review'],
        ].map(([ic,bg,col,v,l])=>(
          <div className="stat-card" key={l}><div className="sc-icon" style={{background:bg,color:col}}>{ic}</div><div className="sc-val">{v}</div><div className="sc-lbl">{l}</div></div>
        ))}
      </div>
      {/* Test history */}
      <div className="card mb-6">
        <div className="card-header"><div className="card-title">Test History</div></div>
        <div className="tbl-wrap"><table>
          <thead><tr><th>#</th><th>Test Name</th><th>Ordered By</th><th>Lab</th><th>Date</th><th>Status</th><th>Result</th><th>Actions</th></tr></thead>
          <tbody>{reports.map((r,i)=>(
            <tr key={r._id||i}>
              <td style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'.72rem',color:'var(--slate-400)'}}>#{String(i+1).padStart(3,'0')}</td>
              <td><strong>{r.testName}</strong></td>
              <td style={{fontSize:'.82rem'}}>{r.doctor?.name||'—'}</td>
              <td style={{fontSize:'.78rem'}}>{r.labName||'City Diagnostics'}</td>
              <td style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'.75rem'}}>{new Date(r.date||r.createdAt||Date.now()).toLocaleDateString()}</td>
              <td><span className={`badge ${r.status==='ready'?'badge-green':r.status==='processing'?'badge-amber':'badge-gray'}`} style={{textTransform:'capitalize'}}>{r.status}</span></td>
              <td>{r.results?.length?<span className={`badge ${cardBadge(r.results)}`}>{cardLabel(r.results)}</span>:<span className="badge badge-gray">Pending</span>}</td>
              <td><div style={{display:'flex',gap:5}}>
                {r.status==='ready'&&r.results?.length>0&&<>
                  <button className="btn btn-outline btn-sm" onClick={()=>setViewReport(r)}>👁 View</button>
                  <button className="btn btn-ghost btn-sm" onClick={()=>downloadLabReport(r,user?.name)}>⬇</button>
                </>}
                {r.status==='processing'&&<span style={{fontSize:'.74rem',color:'var(--slate-400)'}}>Processing…</span>}
              </div></td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
      {/* Detailed cards */}
      <div className="grid-2">
        {reports.filter(r=>r.results?.length>0).map(rep=>(
          <div className="card" key={rep._id}>
            <div className="card-header">
              <div className="card-title">{rep.testName}</div>
              <div style={{display:'flex',gap:8,alignItems:'center'}}>
                <span className={`badge ${cardBadge(rep.results)}`}>{cardLabel(rep.results)}</span>
                <button className="btn btn-ghost btn-sm" onClick={()=>setViewReport(rep)}>View →</button>
              </div>
            </div>
            <div className="tbl-wrap"><table>
              <thead><tr><th>Parameter</th><th>Result</th><th>Reference</th><th>Status</th></tr></thead>
              <tbody>{rep.results.map(row=>(
                <tr key={row.parameter}>
                  <td>{row.parameter}</td>
                  <td className={sCls(row.status)}>{row.value} <span style={{fontWeight:400,fontSize:'.74rem',opacity:.7}}>{row.unit}</span></td>
                  <td style={{fontSize:'.78rem',color:'var(--slate-500)'}}>{row.referenceRange}</td>
                  <td><span className={`badge ${bCls(row.status)}`} style={{textTransform:'capitalize'}}>{row.status}</span></td>
                </tr>
              ))}</tbody>
            </table></div>
            <div style={{padding:'12px 18px',display:'flex',gap:8}}>
              <button className="btn btn-primary btn-sm" onClick={()=>downloadLabReport(rep,user?.name)}>⬇ Download</button>
              <button className="btn btn-outline btn-sm" onClick={()=>{ toast.success('📤 Report shared with your doctor!'); }}>📤 Share with Doctor</button>
            </div>
          </div>
        ))}
      </div>
      {/* View Report Modal */}
      {viewReport&&(
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setViewReport(null)}>
          <div className="modal" style={{maxWidth:700}}>
            <div className="modal-header" style={{background:'linear-gradient(135deg,#0f766e,#0d9488)',color:'white',borderRadius:'24px 24px 0 0'}}>
              <div>
                <div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.25rem',fontWeight:700}}>🧪 {viewReport.testName}</div>
                <div style={{fontSize:'.78rem',opacity:.85,marginTop:3}}>{viewReport.labName} • {new Date(viewReport.date||viewReport.createdAt||Date.now()).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</div>
              </div>
              <button style={{background:'rgba(255,255,255,.2)',border:'none',color:'white',width:32,height:32,borderRadius:'50%',cursor:'pointer',fontSize:16}} onClick={()=>setViewReport(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,padding:14,background:'var(--indigo-50)',border:'1px solid var(--indigo-100)',borderRadius:12,marginBottom:18}}>
                {[['Ordered By',viewReport.doctor?.name||'—'],['Lab',viewReport.labName||'City Diagnostics'],['Status','READY ✓']].map(([k,v])=>(
                  <div key={k}><div style={{fontSize:'.66rem',textTransform:'uppercase',letterSpacing:'.08em',color:'var(--slate-400)',fontWeight:700,marginBottom:3}}>{k}</div><div style={{fontWeight:700,fontSize:'.85rem'}}>{v}</div></div>
                ))}
              </div>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                <thead><tr style={{background:'var(--bg)'}}>
                  {['Parameter','Result','Reference Range','Status'].map(h=><th key={h} style={{padding:'10px 14px',textAlign:'left',fontSize:'.68rem',textTransform:'uppercase',letterSpacing:'.08em',color:'var(--slate-500)',borderBottom:'2px solid var(--border)'}}>{h}</th>)}
                </tr></thead>
                <tbody>{viewReport.results?.map(row=>(
                  <tr key={row.parameter} style={{borderBottom:'1px solid var(--border)'}}>
                    <td style={{padding:'12px 14px',fontWeight:600,fontSize:'.88rem'}}>{row.parameter}</td>
                    <td style={{padding:'12px 14px',fontFamily:'IBM Plex Mono,monospace',fontWeight:700}} className={sCls(row.status)}>{row.value} <span style={{fontWeight:400,fontSize:'.74rem',opacity:.65}}>{row.unit}</span></td>
                    <td style={{padding:'12px 14px',fontSize:'.8rem',color:'var(--slate-500)'}}>{row.referenceRange}</td>
                    <td style={{padding:'12px 14px'}}><span className={`badge ${bCls(row.status)}`} style={{textTransform:'capitalize'}}>{row.status}</span></td>
                  </tr>
                ))}</tbody>
              </table>
              <div style={{marginTop:16,padding:'12px 14px',background:'#FFFBEB',border:'1px solid #FDE68A',borderRadius:10,fontSize:'.78rem',color:'var(--amber-600)',display:'flex',gap:8}}>
                <span>⚠️</span><span>Results are for reference only. Consult your physician for proper medical interpretation.</span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={()=>setViewReport(null)}>Close</button>
              <button className="btn btn-outline" onClick={()=>toast.success('📤 Report shared!')}>📤 Share with Doctor</button>
              <button className="btn btn-primary" onClick={()=>{downloadLabReport(viewReport,user?.name);setViewReport(null);}}>⬇ Download Report</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   PHARMACY
═══════════════════════════════════════════ */
export function Pharmacy({setTitle}) {
  const [cart,setCart] = useState([]);
  const [cartOpen,setCartOpen] = useState(false);
  const [ordered,setOrdered] = useState(false);
  useEffect(()=>{setTitle?.('Pharmacy');},[]);
  const meds = [
    {id:'m1',name:'Metformin 500mg',cat:'Diabetes',dosage:'1×2 daily',price:85,icon:'💊',stock:'In Stock'},
    {id:'m2',name:'Atorvastatin 10mg',cat:'Cardiology',dosage:'1× nightly',price:120,icon:'🔵',stock:'In Stock'},
    {id:'m3',name:'Lisinopril 5mg',cat:'Cardiology',dosage:'1× daily',price:95,icon:'🟡',stock:'Low Stock'},
    {id:'m4',name:'Vitamin D3 1000IU',cat:'Supplements',dosage:'1× daily',price:65,icon:'🟠',stock:'In Stock'},
    {id:'m5',name:'Aspirin 75mg',cat:'Cardiology',dosage:'1× daily',price:30,icon:'🔴',stock:'In Stock'},
    {id:'m6',name:'Omeprazole 20mg',cat:'Gastro',dosage:'1× morning',price:55,icon:'🟢',stock:'In Stock'},
  ];
  const addToCart = med=>{
    setCart(p=>{const ex=p.find(c=>c.id===med.id);return ex?p.map(c=>c.id===med.id?{...c,qty:c.qty+1}:c):[...p,{...med,qty:1}];});
    toast.success(`✅ ${med.name} added!`);
  };
  const total = cart.reduce((s,c)=>s+c.price*c.qty,0);
  const placeOrder = ()=>{
    if(!cart.length){toast.error('Cart is empty');return;}
    setOrdered(true); setCart([]);
    toast.success('📦 Order sent to admin for confirmation! You will be notified once dispatched.');
    setTimeout(()=>setOrdered(false),6000);
  };
  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{marginBottom:0}}><h2>Pharmacy</h2><p>Order medicines and manage prescriptions</p></div>
        <button className="btn btn-primary" style={{position:'relative'}} onClick={()=>setCartOpen(true)}>
          🛒 Cart{cart.length>0&&<span style={{position:'absolute',top:-7,right:-7,width:20,height:20,background:'var(--rose-500)',borderRadius:'50%',fontSize:'.62rem',fontWeight:700,color:'white',display:'flex',alignItems:'center',justifyContent:'center',border:'2px solid var(--bg)'}}>{cart.reduce((s,c)=>s+c.qty,0)}</span>}
        </button>
      </div>
      {ordered&&<div style={{background:'linear-gradient(135deg,var(--emerald-500),#059669)',borderRadius:16,padding:'18px 24px',color:'white',marginBottom:20,display:'flex',alignItems:'center',gap:14}}>
        <span style={{fontSize:36}}>🎉</span><div><div style={{fontWeight:700}}>Order Sent to Admin!</div><div style={{opacity:.9,fontSize:'.85rem'}}>Admin will confirm and dispatch your medicines. You'll get notified.</div></div>
      </div>}
      <div className="grid-4 mb-6">
        {[['💊','var(--indigo-50)','var(--indigo-600)','5','Active Prescriptions'],['🔄','var(--amber-50)','var(--amber-600)','2','Refills Due'],['📦','var(--sky-50)','var(--sky-500)','1','In Transit'],['✅','var(--emerald-50,#ECFDF5)','var(--emerald-500)','18','Delivered']].map(([ic,bg,col,v,l])=>(
          <div className="stat-card" key={l}><div className="sc-icon" style={{background:bg,color:col}}>{ic}</div><div className="sc-val">{v}</div><div className="sc-lbl">{l}</div></div>
        ))}
      </div>
      <div className="grid-2 mb-6">
        <div className="card"><div className="card-header"><div className="card-title">Current Prescriptions</div></div>
          <div className="tbl-wrap"><table><thead><tr><th>Medicine</th><th>Dosage</th><th>Refills</th><th>Action</th></tr></thead><tbody>
            {[['Metformin 500mg','1×2 daily','badge-green','2 left','m1'],['Atorvastatin 10mg','1× nightly','badge-amber','1 left','m2'],['Lisinopril 5mg','1× daily','badge-rose','None','m3'],['Vitamin D3','1× daily','badge-green','4 left','m4']].map(([m,d,c,r,id])=>(
              <tr key={m}><td><strong>{m}</strong></td><td style={{fontSize:'.8rem'}}>{d}</td><td><span className={`badge ${c}`}>{r}</span></td>
                <td><button className="btn btn-primary btn-sm" onClick={()=>addToCart(meds.find(x=>x.id===id)||{id,name:m,price:80,icon:'💊',dosage:d,qty:1})}>Order</button></td>
              </tr>
            ))}
          </tbody></table></div>
        </div>
        <div className="card"><div className="card-header"><div className="card-title">Recent Orders</div></div>
          <div className="tbl-wrap"><table><thead><tr><th>Order ID</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead><tbody>
            {[['#RX-0241','Feb 22','₹485','badge-blue','In Transit'],['#RX-0198','Feb 10','₹280','badge-green','Delivered'],['#RX-0157','Jan 28','₹760','badge-green','Delivered']].map(([id,d,a,c,s])=>(
              <tr key={id}><td style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'.75rem'}}>{id}</td><td>{d}</td><td>{a}</td><td><span className={`badge ${c}`}>{s}</span></td></tr>
            ))}
          </tbody></table></div>
        </div>
      </div>
      <div className="card"><div className="card-header"><div className="card-title">🏪 Medicine Store</div><span className="badge badge-indigo">{meds.length} Products</span></div>
        <div className="card-body"><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))',gap:14}}>
          {meds.map(med=>(
            <div key={med.id} style={{background:'var(--bg)',border:'1px solid var(--border)',borderRadius:12,padding:16,textAlign:'center',transition:'all .2s',cursor:'default'}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--teal-300)';e.currentTarget.style.boxShadow='var(--shadow-sm)';}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.boxShadow='none';}}>
              <div style={{fontSize:30,marginBottom:8}}>{med.icon}</div>
              <div style={{fontWeight:700,fontSize:'.88rem',marginBottom:2}}>{med.name}</div>
              <div style={{fontSize:'.72rem',color:'var(--indigo-600)',fontWeight:600,marginBottom:2}}>{med.cat}</div>
              <div style={{fontSize:'.72rem',color:'var(--slate-500)',marginBottom:8}}>{med.dosage}</div>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                <span style={{fontWeight:700,color:'var(--indigo-700)'}}>₹{med.price}</span>
                <span className={`badge ${med.stock==='In Stock'?'badge-green':'badge-amber'}`} style={{fontSize:'.62rem'}}>{med.stock}</span>
              </div>
              <button className="btn btn-primary btn-sm" style={{width:'100%',justifyContent:'center'}} onClick={()=>addToCart(med)}>Add to Cart</button>
            </div>
          ))}
        </div></div>
      </div>
      {cartOpen&&(
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setCartOpen(false)}>
          <div className="modal"><div className="modal-header"><div className="modal-title">🛒 Your Cart</div><button className="modal-close" onClick={()=>setCartOpen(false)}>✕</button></div>
            <div className="modal-body">
              {cart.length===0?<div style={{textAlign:'center',padding:32,color:'var(--slate-400)'}}><div style={{fontSize:42,marginBottom:10}}>🛒</div><p>Cart is empty</p></div>:
                <>
                  {cart.map(c=>(
                    <div key={c.id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
                      <div style={{display:'flex',alignItems:'center',gap:10}}><span style={{fontSize:22}}>{c.icon||'💊'}</span>
                        <div><div style={{fontWeight:700,fontSize:'.88rem'}}>{c.name}</div><div style={{fontSize:'.72rem',color:'var(--slate-500)'}}>{c.dosage}</div></div>
                      </div>
                      <div style={{display:'flex',alignItems:'center',gap:10}}>
                        <span style={{fontWeight:700,color:'var(--indigo-700)'}}>₹{c.price*c.qty}</span>
                        <div style={{display:'flex',alignItems:'center',gap:5,background:'var(--bg)',border:'1px solid var(--border)',borderRadius:8,padding:'2px 6px'}}>
                          <button style={{background:'none',border:'none',cursor:'pointer',fontSize:14,color:'var(--rose-500)'}} onClick={()=>setCart(p=>p.map(x=>x.id===c.id&&x.qty>1?{...x,qty:x.qty-1}:x).filter(x=>x.qty>0))}>−</button>
                          <span style={{fontWeight:700,fontSize:'.85rem',minWidth:16,textAlign:'center'}}>{c.qty}</span>
                          <button style={{background:'none',border:'none',cursor:'pointer',fontSize:14,color:'var(--indigo-500)'}} onClick={()=>setCart(p=>p.map(x=>x.id===c.id?{...x,qty:x.qty+1}:x))}>+</button>
                        </div>
                        <button style={{background:'none',border:'none',color:'var(--rose-500)',cursor:'pointer',fontSize:16}} onClick={()=>setCart(p=>p.filter(x=>x.id!==c.id))}>✕</button>
                      </div>
                    </div>
                  ))}
                  <div style={{display:'flex',justifyContent:'space-between',padding:'12px 0',fontWeight:700,fontSize:'1rem'}}>
                    <span>Total</span><span style={{color:'var(--indigo-700)'}}>₹{total}</span>
                  </div>
                </>
              }
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={()=>setCartOpen(false)}>Continue Shopping</button>
              <button className="btn btn-primary" onClick={()=>{placeOrder();setCartOpen(false);}}>✅ Place Order (₹{total})</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   HEALTH RECORDS
═══════════════════════════════════════════ */
export function HealthRecords({setTitle}) {
  const {user,profile} = useAuth();
  const [tab,setTab] = useState('summary');
  const [viewDoc,setViewDoc] = useState(null);
  const [uploadModal,setUploadModal] = useState(false);
  const [uploadForm,setUploadForm] = useState({name:'',type:'Lab Report',notes:''});
  useEffect(()=>{setTitle?.('Health Records');},[]);
  const vaccinations=[
    {name:'COVID-19 Booster',date:'Sep 15, 2023',nextDue:'Sep 2025',status:'badge-green',label:'Current'},
    {name:'Influenza Flu Shot',date:'Oct 2, 2024',nextDue:'Oct 2025',status:'badge-green',label:'Current'},
    {name:'Hepatitis B',date:'Jan 12, 2022',nextDue:'—',status:'badge-green',label:'Complete'},
    {name:'Tetanus (Td)',date:'Mar 5, 2021',nextDue:'Mar 2031',status:'badge-green',label:'Current'},
    {name:'Typhoid',date:'Jun 18, 2023',nextDue:'Jun 2026',status:'badge-amber',label:'Due Soon'},
    {name:'Pneumococcal',date:'—',nextDue:'Recommended',status:'badge-rose',label:'Not Done'},
  ];
  const docs=[
    {name:'CBC Blood Test Report',type:'badge-blue',typeName:'Lab Report',doctor:'Dr. R. Sharma',date:'Feb 20, 2025',size:'2.4 MB'},
    {name:'Lipid Profile Report',type:'badge-blue',typeName:'Lab Report',doctor:'Dr. R. Sharma',date:'Feb 20, 2025',size:'1.8 MB'},
    {name:'Cardiology Note',type:'badge-teal',typeName:'Prescription',doctor:'Dr. R. Sharma',date:'Jan 25, 2025',size:'420 KB'},
    {name:'ECG Stress Test',type:'badge-amber',typeName:'Diagnostic',doctor:'Dr. R. Sharma',date:'Jan 25, 2025',size:'3.2 MB'},
    {name:'Eye Examination',type:'badge-violet',typeName:'Imaging',doctor:'Dr. D. Rao',date:'Dec 10, 2024',size:'5.1 MB'},
  ];
  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{marginBottom:0}}><h2>Health Records</h2><p>Complete medical history and documents</p></div>
        <button className="btn btn-primary" onClick={()=>setUploadModal(true)}>+ Upload Record</button>
      </div>
      <div style={{display:'flex',gap:6,marginBottom:22}}>
        {[['summary','📋 Summary'],['vaccinations','💉 Vaccinations'],['documents','📁 Documents'],['timeline','🕐 Timeline']].map(([id,label])=>(
          <button key={id} className={`filter-pill ${tab===id?'active':''}`} onClick={()=>setTab(id)}>{label}</button>
        ))}
      </div>
      {tab==='summary'&&(
        <div className="grid-2">
          <div className="card"><div className="card-header"><div className="card-title">Patient Summary</div></div>
            <div className="card-body">
              <div className="flex-center" style={{marginBottom:18,paddingBottom:16,borderBottom:'1px solid var(--border)'}}>
                <div className="avatar-sm" style={{width:58,height:58,fontSize:20}}>{user?.name?.slice(0,2).toUpperCase()}</div>
                <div><div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.2rem',fontWeight:700}}>{user?.name}</div>
                  <div style={{color:'var(--indigo-600)',fontSize:'.82rem',fontWeight:600}}>Patient ID: P-{user?._id?.slice(-5).toUpperCase()}</div></div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                {[['Blood Group',profile?.bloodGroup||'O+'],['Height',`${profile?.height||178} cm`],['Weight',`${profile?.weight||72} kg`],['BMI',`${((profile?.weight||72)/((profile?.height||178)/100)**2).toFixed(1)} Normal`]].map(([k,v])=>(
                  <div key={k} style={{background:'var(--bg)',padding:'10px 13px',borderRadius:8,border:'1px solid var(--border)'}}>
                    <div style={{color:'var(--slate-400)',fontSize:'.67rem',textTransform:'uppercase',letterSpacing:'.06em',marginBottom:3}}>{k}</div>
                    <strong style={{fontSize:'.85rem'}}>{v}</strong>
                  </div>
                ))}
              </div>
              <div style={{marginTop:12,padding:'12px 14px',background:'var(--rose-100)',border:'1px solid #FECDD3',borderRadius:10}}>
                <div style={{fontSize:'.68rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.06em',color:'var(--rose-500)',marginBottom:5}}>⚠️ Allergies</div>
                <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{(profile?.allergies||['Penicillin','Sulfa']).map(a=><span key={a} style={{background:'white',border:'1px solid #FECDD3',color:'var(--rose-500)',padding:'2px 10px',borderRadius:20,fontSize:'.75rem',fontWeight:600}}>{a}</span>)}</div>
              </div>
              <div style={{marginTop:10,padding:'12px 14px',background:'#FFFBEB',border:'1px solid #FDE68A',borderRadius:10}}>
                <div style={{fontSize:'.68rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.06em',color:'var(--amber-600)',marginBottom:5}}>🩺 Chronic Conditions</div>
                <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{(profile?.chronicConditions||['Type 2 Diabetes','Hypertension']).map(c=><span key={c} style={{background:'white',border:'1px solid #FDE68A',color:'var(--amber-600)',padding:'2px 10px',borderRadius:20,fontSize:'.75rem',fontWeight:600}}>{c}</span>)}</div>
              </div>
            </div>
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:18}}>
            <div className="card"><div className="card-header"><div className="card-title">Emergency Contact</div></div>
              <div className="card-body">
                <div style={{background:'var(--indigo-50)',border:'1px solid var(--indigo-100)',borderRadius:12,padding:'14px 16px'}}>
                  <div style={{fontWeight:700,marginBottom:2}}>{profile?.emergencyContact?.name||'Priya Kumar'}</div>
                  <div style={{fontSize:'.78rem',color:'var(--indigo-600)',fontWeight:600,marginBottom:6}}>{profile?.emergencyContact?.relation||'Spouse'}</div>
                  <div style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'.88rem'}}>{profile?.emergencyContact?.phone||'+91 98765 11111'}</div>
                </div>
              </div>
            </div>
            <div className="card"><div className="card-header"><div className="card-title">Insurance Details</div></div>
              <div className="card-body">
                <div style={{background:'linear-gradient(135deg,var(--indigo-50),var(--bg-2))',border:'1px solid var(--indigo-100)',borderRadius:12,padding:16}}>
                  <div style={{fontWeight:700,marginBottom:4}}>{profile?.insurance?.provider||'Star Health Insurance'}</div>
                  <div style={{fontSize:'.78rem',color:'var(--slate-500)',marginBottom:12}}>Policy: {profile?.insurance?.policyNumber||'SH-2345-XXXXX'}</div>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:9,fontSize:'.82rem'}}>
                    {[['Coverage',`₹${(profile?.insurance?.coverage||500000).toLocaleString()}`],['Valid Till','Dec 2025'],['Type','Family Floater'],['Claimed','₹1,20,000']].map(([k,v])=>(
                      <div key={k}><span style={{color:'var(--slate-400)'}}>{k}:</span> <strong>{v}</strong></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {tab==='vaccinations'&&(
        <div className="card"><div className="card-header"><div className="card-title">Vaccination History</div><button className="btn btn-primary btn-sm" onClick={()=>toast.success('Request sent to doctor!')}>+ Add</button></div>
          <div className="tbl-wrap"><table><thead><tr><th>Vaccine</th><th>Date Given</th><th>Next Due</th><th>Status</th><th>Certificate</th></tr></thead>
            <tbody>{vaccinations.map(v=>(
              <tr key={v.name}><td><strong>{v.name}</strong></td><td>{v.date}</td><td>{v.nextDue}</td>
                <td><span className={`badge ${v.status}`}>{v.label}</span></td>
                <td>{v.label!=='Not Done'?<button className="btn btn-ghost btn-sm" onClick={()=>{
                    const html=`<html><head><title>Vaccination Certificate</title><style>body{font-family:sans-serif;padding:50px;max-width:600px;margin:auto;text-align:center}h1{color:#4f46e5}.badge{background:#d1fae5;color:#059669;padding:8px 20px;border-radius:20px;font-weight:700;font-size:1.1rem;display:inline-block;margin:20px 0}.border-box{border:2px solid #4f46e5;border-radius:16px;padding:30px;margin:20px 0}</style></head><body><h1>🏥 MediCare Plus</h1><h2>Vaccination Certificate</h2><div class="border-box"><h3>${v.name}</h3><p>Date Administered: <strong>${v.date}</strong></p><p>Next Due: <strong>${v.nextDue}</strong></p><div class="badge">✓ ${v.label}</div></div><p style="color:#94a3b8;font-size:.8rem">Issued by MediCare Plus Hospital</p></body></html>`;
                    const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([html],{type:'text/html'})),download:`Certificate-${v.name.replace(/\s+/g,'-')}.html`});
                    document.body.appendChild(a);a.click();document.body.removeChild(a);
                    toast.success('Certificate downloaded!');
                  }}>⬇ Certificate</button>:<span style={{color:'var(--slate-400)',fontSize:'.75rem'}}>—</span>}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </div>
      )}
      {tab==='documents'&&(
        <div className="card"><div className="card-header"><div className="card-title">Documents & Reports</div></div>
          <div className="tbl-wrap"><table><thead><tr><th>Document</th><th>Type</th><th>Doctor</th><th>Date</th><th>Size</th><th>Action</th></tr></thead>
            <tbody>{docs.map(d=>(
              <tr key={d.name}><td><strong>{d.name}</strong></td><td><span className={`badge ${d.type}`}>{d.typeName}</span></td>
                <td>{d.doctor}</td><td style={{fontSize:'.78rem'}}>{d.date}</td><td style={{fontSize:'.75rem',color:'var(--slate-400)'}}>{d.size}</td>
                <td><div style={{display:'flex',gap:5}}>
                  <button className="btn btn-outline btn-sm" onClick={()=>setViewDoc(d)}>View</button>
                  <button className="btn btn-ghost btn-sm" onClick={()=>{
                    const html=`<html><body style="font-family:sans-serif;padding:40px"><h2>MediCare Plus — ${d.typeName}</h2><hr/><h3>${d.name}</h3><p>Doctor: <strong>${d.doctor}</strong></p><p>Date: ${d.date}</p><p>Type: ${d.typeName}</p><p>File Size: ${d.size}</p><hr/><p style="color:#64748b;font-size:.8rem">This document was obtained from your medical records. For full document, please visit the hospital.</p></body></html>`;
                    const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([html],{type:'text/html'})),download:`${d.name.replace(/\s+/g,'-')}.html`});
                    document.body.appendChild(a);a.click();document.body.removeChild(a);
                    toast.success('Document downloaded!');
                  }}>⬇</button>
                </div></td>
              </tr>
            ))}</tbody>
          </table></div>
        </div>
      )}
      {tab==='timeline'&&(
        <div className="card"><div className="card-header"><div className="card-title">Medical Timeline</div></div>
          <div className="card-body">
            {[['Feb 20, 2025','🧪','Lab Tests Completed','CBC and Lipid Profile results are now available'],
              ['Feb 15, 2025','📅','Cardiology Follow-up','Routine check-up with Dr. Rajesh Sharma'],
              ['Jan 25, 2025','💊','Prescription Updated','Atorvastatin dosage adjusted'],
              ['Dec 10, 2024','👁','Eye Examination','Annual vision check with Dr. Deepa Rao'],
              ['Oct 2, 2024','💉','Influenza Vaccination','Annual flu shot administered'],
              ['Sep 5, 2024','🏥','Annual Health Check','Complete body check-up and blood work'],
            ].map((item,i)=>(
              <div key={i} className="timeline-item" style={{marginBottom:18}}>
                <div className="tl-dot" style={{background:i===0?'linear-gradient(135deg,var(--indigo-500),var(--indigo-700))':'var(--bg)',border:i===0?'none':'2px solid var(--border)'}}>{item[1]}</div>
                <div style={{flex:1,paddingTop:4}}>
                  <div style={{fontSize:'.7rem',color:'var(--slate-400)',fontFamily:'IBM Plex Mono,monospace',marginBottom:3}}>{item[0]}</div>
                  <div style={{fontWeight:700,fontSize:'.9rem'}}>{item[2]}</div>
                  <div style={{fontSize:'.8rem',color:'var(--slate-500)',marginTop:2}}>{item[3]}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {viewDoc && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setViewDoc(null)}>
          <div className="modal" style={{maxWidth:480}}>
            <div className="modal-header"><div className="modal-title">📄 {viewDoc.typeName}</div><button className="modal-close" onClick={()=>setViewDoc(null)}>✕</button></div>
            <div className="modal-body">
              <div style={{padding:'14px',background:'var(--indigo-50)',border:'1.5px solid var(--indigo-100)',borderRadius:12,marginBottom:14}}>
                <div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.1rem',fontStyle:'italic',marginBottom:4}}>{viewDoc.name}</div>
                <div style={{display:'flex',gap:7,marginBottom:6}}><span className={`badge ${viewDoc.type}`}>{viewDoc.typeName}</span></div>
                <div style={{fontSize:'.78rem',color:'var(--warm-400)'}}>By {viewDoc.doctor} · {viewDoc.date}</div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14}}>
                {[['Doctor',viewDoc.doctor],['Date',viewDoc.date],['File Size',viewDoc.size],['Type',viewDoc.typeName]].map(([k,v])=>(
                  <div key={k} style={{background:'var(--bg)',padding:'10px 13px',borderRadius:9,border:'1px solid var(--border)'}}>
                    <div style={{fontSize:'.64rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--warm-400)',marginBottom:3}}>{k}</div>
                    <strong style={{fontSize:'.84rem'}}>{v}</strong>
                  </div>
                ))}
              </div>
              <div style={{padding:'12px 14px',background:'var(--amber-50)',border:'1px solid var(--amber-200)',borderRadius:10,fontSize:'.82rem',color:'var(--amber-700)'}}>
                📋 This is a summary view. Download the full document for complete details.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={()=>setViewDoc(null)}>Close</button>
              <button className="btn btn-outline" onClick={()=>{
                const html=`<html><body style="font-family:sans-serif;padding:40px"><h2>MediCare Plus — ${viewDoc.typeName}</h2><hr/><h3>${viewDoc.name}</h3><p>Doctor: <strong>${viewDoc.doctor}</strong></p><p>Date: ${viewDoc.date}</p><p>Type: ${viewDoc.typeName}</p></body></html>`;
                const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([html],{type:'text/html'})),download:`${viewDoc.name.replace(/ /g,'-')}.html`});
                document.body.appendChild(a);a.click();document.body.removeChild(a);
                toast.success('Downloaded!'); setViewDoc(null);
              }}>⬇ Download</button>
            </div>
          </div>
        </div>
      )}

      {uploadModal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setUploadModal(false)}>
          <div className="modal" style={{maxWidth:460}}>
            <div className="modal-header"><div className="modal-title">📎 Upload Health Record</div><button className="modal-close" onClick={()=>setUploadModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group"><label className="form-label">Document Name *</label>
                <input className="form-control" value={uploadForm.name} onChange={e=>setUploadForm(p=>({...p,name:e.target.value}))} placeholder="e.g. Blood Test Report Feb 2025" />
              </div>
              <div className="form-group"><label className="form-label">Document Type</label>
                <select className="form-control" value={uploadForm.type} onChange={e=>setUploadForm(p=>({...p,type:e.target.value}))}>
                  {['Lab Report','Prescription','X-Ray','Imaging','Diagnostic','Insurance'].map(t=><option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Notes</label>
                <textarea className="form-control" rows={2} value={uploadForm.notes} onChange={e=>setUploadForm(p=>({...p,notes:e.target.value}))} placeholder="Any additional notes…" />
              </div>
              <div style={{border:'2px dashed var(--border)',borderRadius:12,padding:'24px',textAlign:'center',background:'var(--bg)',color:'var(--warm-400)',fontSize:'.85rem'}}>
                📎 Click to select file or drag and drop here<br/><span style={{fontSize:'.72rem'}}>PDF, JPG, PNG up to 10MB</span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={()=>setUploadModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={()=>{
                if(!uploadForm.name){toast.error('Enter document name');return;}
                toast.success(`${uploadForm.name} uploaded successfully!`);
                setUploadModal(false); setUploadForm({name:'',type:'Lab Report',notes:''});
              }}>📤 Upload Record</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   EMERGENCY
═══════════════════════════════════════════ */
export function Emergency({setTitle}) {
  useEffect(()=>{setTitle?.('Emergency Services');},[]);
  const [calling,setCalling] = useState(null);
  const call=(name)=>{setCalling(name);toast.success(`📞 Connecting to ${name}…`);setTimeout(()=>setCalling(null),3000);};
  return (
    <div className="page">
      <div className="page-header mb-6"><h2 style={{color:'var(--rose-500)'}}>🚨 Emergency Services</h2><p>Immediate access to critical care and emergency contacts</p></div>
      <div style={{background:'linear-gradient(135deg,#F43F5E,#9F1239)',borderRadius:22,padding:'28px 36px',color:'white',marginBottom:24,display:'flex',alignItems:'center',gap:22,boxShadow:'0 12px 40px rgba(244,63,94,.3)'}}>
        <div style={{fontSize:52,flexShrink:0}}>🚑</div>
        <div style={{flex:1}}>
          <h3 style={{fontFamily:'DM Serif Display,serif',fontSize:'1.6rem',marginBottom:6}}>Need Immediate Help?</h3>
          <p style={{opacity:.9,fontSize:'.9rem',marginBottom:16}}>Call emergency services or our 24/7 hospital hotline immediately.</p>
          <div style={{display:'flex',gap:12}}>
            <a href="tel:108" onClick={()=>toast.success('📞 Calling 108 – Ambulance')} style={{background:'white',color:'var(--rose-500)',padding:'11px 24px',borderRadius:10,fontWeight:700,fontSize:'.9rem',textDecoration:'none',display:'inline-flex',alignItems:'center',gap:8}}>📞 108 — Ambulance</a>
            <button style={{background:'rgba(255,255,255,.2)',color:'white',padding:'11px 24px',borderRadius:10,fontWeight:700,border:'1.5px solid rgba(255,255,255,.4)',cursor:'pointer'}} onClick={()=>call('Hospital Hotline')}>📞 Hospital Hotline</button>
          </div>
        </div>
        <div style={{textAlign:'center',background:'rgba(255,255,255,.15)',borderRadius:16,padding:'16px 22px',border:'1px solid rgba(255,255,255,.25)'}}>
          <div style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'2rem',fontWeight:700}}>108</div>
          <div style={{fontSize:'.72rem',opacity:.85}}>National Ambulance</div>
        </div>
      </div>
      {calling&&<div style={{background:'#f0fdf4',border:'2px solid #86efac',borderRadius:12,padding:'14px 20px',marginBottom:18,display:'flex',alignItems:'center',gap:12}}>
        <span style={{fontSize:28}}>📞</span><div><div style={{fontWeight:700,color:'#15803d'}}>Connecting to {calling}…</div><div style={{fontSize:'.8rem',color:'#64748b'}}>Please hold</div></div>
      </div>}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:18,marginBottom:24}}>
        {[['🚑','Ambulance','Emergency transport','108'],['🏥','Emergency Room','Direct ER contact','011-2345-6789'],['☎️','Poison Control','24/7 helpline','1800-116-117'],['🩸','Blood Bank','Emergency supply','011-2345-0001'],['💊','ICU Pharmacy','24/7 pharmacy','Ext. 1102'],['🧠','Mental Health','Crisis support','9152987821']].map(([ic,t,d,n])=>(
          <div key={t} style={{background:'white',border:'1.5px solid #FECDD3',borderRadius:16,padding:'22px',textAlign:'center',cursor:'pointer',transition:'all .22s'}}
            onMouseEnter={e=>{e.currentTarget.style.background='#FFF5F5';e.currentTarget.style.transform='scale(1.03)';}}
            onMouseLeave={e=>{e.currentTarget.style.background='white';e.currentTarget.style.transform='scale(1)';}}
            onClick={()=>call(t)}>
            <div style={{fontSize:34,marginBottom:8}}>{ic}</div>
            <h3 style={{fontFamily:'DM Serif Display,serif',fontSize:'1rem',marginBottom:4}}>{t}</h3>
            <p style={{fontSize:'.72rem',color:'var(--slate-500)',marginBottom:10}}>{d}</p>
            <div style={{fontFamily:'IBM Plex Mono,monospace',fontWeight:700,color:'var(--rose-500)',background:'var(--rose-100)',padding:'4px 10px',borderRadius:8,fontSize:'.85rem'}}>{n}</div>
          </div>
        ))}
      </div>
      <div className="card"><div className="card-header"><div className="card-title">🗺 Nearest Emergency Facilities</div></div>
        <div className="tbl-wrap"><table><thead><tr><th>Facility</th><th>Distance</th><th>Level</th><th>ER Beds</th><th>Wait Time</th><th>Contact</th></tr></thead>
          <tbody>
            {[['AIIMS Emergency','1.2 km','Level I','badge-green','12 beds','~15 min','011-2658-8500'],
              ['Apollo Hospital','3.5 km','Level II','badge-amber','8 beds','~25 min','1800-102-8586'],
              ['Safdarjung Hospital','4.1 km','Level II','badge-rose','3 beds','~40 min','011-2673-0000'],
              ['Max Hospital','5.8 km','Level I','badge-green','15 beds','~20 min','1800-200-9494'],
            ].map(([n,d,tl,tc,b,w,ph])=>(
              <tr key={n}><td><strong>{n}</strong></td>
                <td style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'.82rem',color:'var(--indigo-600)'}}>{d}</td>
                <td><span className="badge badge-indigo">{tl}</span></td>
                <td><span className={`badge ${tc}`}>{b}</span></td>
                <td style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'.82rem'}}>{w}</td>
                <td><button className="btn btn-outline btn-sm" onClick={()=>call(n)}>{ph}</button></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   BILLING — Real Payment Modal
═══════════════════════════════════════════ */
export function Billing({setTitle}) {
  const {API,user} = useAuth();
  const [bills,setBills] = useState([]);
  // Pending amount from appointments (shown as balance due)
  const APPT_BALANCE = [
    { id:'APT-001', desc:'Cardiology Appointment — Dr. R. Sharma', date:'Feb 25', amount:1500, status:'pending' },
    { id:'APT-002', desc:'Lab Test — CBC (ordered by Dr. Sharma)', date:'Feb 22', amount:480, status:'pending' },
  ];
  const [payModal,setPayModal] = useState(null);
  const [payMethod,setPayMethod] = useState('card');
  const [cardNum,setCardNum] = useState('');
  const [cardName,setCardName] = useState('');
  const [cardExpiry,setCardExpiry] = useState('');
  const [cardCvv,setCardCvv] = useState('');
  const [upiId,setUpiId] = useState('');
  const [processing,setProcessing] = useState(false);
  const [paid,setPaid] = useState(false);
  useEffect(()=>{
    setTitle?.('Billing & Payments');
    API.get('/patients/billing').then(r=>setBills(r.data.data?.length?r.data.data:SAMPLE_BILLING)).catch(()=>setBills(SAMPLE_BILLING));
  },[]);
  const openPay=bill=>{setPayModal(bill);setPayMethod('card');setCardNum('');setCardName('');setCardExpiry('');setCardCvv('');setUpiId('');setPaid(false);};
  const processPay=async()=>{
    if(payMethod==='card'&&(!cardNum||!cardName||!cardExpiry||!cardCvv)){toast.error('Please fill all card details');return;}
    if(payMethod==='upi'&&!upiId){toast.error('Please enter UPI ID');return;}
    setProcessing(true);
    await new Promise(r=>setTimeout(r,2200));
    try{await API.put(`/patients/billing/${payModal._id}/pay`);}catch{}
    setBills(p=>p.map(b=>b._id===payModal._id?{...b,status:'paid'}:b));
    setProcessing(false); setPaid(true);
    setTimeout(()=>{setPayModal(null);toast.success(`✅ ₹${payModal.netPayable?.toLocaleString()} paid successfully!`);},1800);
  };
  const totalPending=bills.filter(b=>b.status==='unpaid').reduce((s,b)=>s+(b.netPayable||0),0);
  const apptPendingTotal = APPT_BALANCE.reduce((s,a)=>s+a.amount,0);
  return (
    <div className="page">
      <div className="flex-between mb-6"><div className="page-header" style={{marginBottom:0}}><h2>Billing & Payments</h2><p>Your invoices, pending balances and payment history</p></div></div>
      {APPT_BALANCE.length > 0 && (
        <div style={{background:'linear-gradient(135deg,#7c3aed,#4f46e5)',borderRadius:14,padding:'16px 20px',color:'white',marginBottom:18,display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12}}>
          <div>
            <div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.1rem',fontStyle:'italic',marginBottom:4}}>Pending Appointment Balance</div>
            <div style={{opacity:.85,fontSize:'.84rem',marginBottom:8}}>You have {APPT_BALANCE.length} upcoming/recent appointments with pending charges</div>
            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
              {APPT_BALANCE.map(a=><span key={a.id} style={{background:'rgba(255,255,255,.15)',borderRadius:20,padding:'3px 10px',fontSize:'.73rem',fontWeight:600}}>{a.desc.split('—')[0].trim()}: ₹{a.amount}</span>)}
            </div>
          </div>
          <div style={{textAlign:'right',flexShrink:0}}>
            <div style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'1.5rem',fontWeight:600}}>₹{apptPendingTotal.toLocaleString()}</div>
            <div style={{fontSize:'.75rem',opacity:.75}}>Total pending</div>
          </div>
        </div>
      )}
      <div className="grid-4 mb-6">
        {[['🧾','var(--amber-50)','var(--amber-600)',`₹${(totalPending+apptPendingTotal).toLocaleString()}`,'Total Outstanding'],
          ['✅','var(--emerald-50,#ECFDF5)','var(--emerald-500)','₹18,450','Total Paid 2025'],
          ['🛡️','var(--sky-50)','var(--sky-500)','₹5,00,000','Insurance Coverage'],
          ['💰','var(--indigo-50)','var(--indigo-600)','₹1,20,000','Insurance Claimed'],
        ].map(([ic,bg,col,v,l])=>(
          <div className="stat-card" key={l}><div className="sc-icon" style={{background:bg,color:col}}>{ic}</div><div className="sc-val" style={{fontSize:'1.3rem'}}>{v}</div><div className="sc-lbl">{l}</div></div>
        ))}
      </div>
      <div className="card mb-6">
        <div className="card-header"><div className="card-title">Appointment Pending Charges</div><span className="badge badge-amber">{APPT_BALANCE.length} Pending</span></div>
        <div className="tbl-wrap"><table><thead><tr><th>ID</th><th>Description</th><th>Date</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>{APPT_BALANCE.map(a=>(
            <tr key={a.id}>
              <td style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'.72rem',color:'var(--warm-400)'}}>{a.id}</td>
              <td><strong>{a.desc}</strong></td>
              <td style={{fontSize:'.82rem'}}>{a.date}</td>
              <td style={{fontFamily:'IBM Plex Mono,monospace',fontWeight:700,color:'var(--rose-500)'}}>₹{a.amount}</td>
              <td><span className="badge badge-amber">Pending</span></td>
              <td><button className="btn btn-primary btn-sm" onClick={()=>openPay({_id:a.id,invoiceNumber:a.id,description:a.desc,amount:a.amount,insuranceCovered:0,netPayable:a.amount,status:'unpaid'})}>💳 Pay Now</button></td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
      <div className="card"><div className="card-header"><div className="card-title">Invoice History</div></div>
        <div className="tbl-wrap"><table><thead><tr><th>Invoice #</th><th>Description</th><th>Date</th><th>Amount</th><th>Insurance</th><th>Net Payable</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>{bills.map(b=>(
            <tr key={b._id}>
              <td style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'.72rem',color:'var(--warm-400)'}}>{b.invoiceNumber}</td>
              <td><strong>{b.description}</strong></td>
              <td style={{fontSize:'.78rem'}}>{new Date(b.createdAt).toLocaleDateString()}</td>
              <td>₹{(b.amount||0).toLocaleString()}</td>
              <td style={{color:'var(--emerald-500)',fontWeight:600}}>-₹{(b.insuranceCovered||0).toLocaleString()}</td>
              <td><strong style={{color:(b.netPayable||0)>0?'var(--rose-500)':'var(--emerald-600)'}}>{'\u20b9'+(b.netPayable||b.amount||0).toLocaleString()}</strong></td>
              <td><span className={`badge ${b.status==='paid'?'badge-green':'badge-rose'}`} style={{textTransform:'capitalize'}}>{b.status}</span></td>
              <td>{b.status==='unpaid'
                ?<button className="btn btn-amber btn-sm" onClick={()=>openPay(b)}>💳 Pay Now</button>
                :<button className="btn btn-ghost btn-sm" onClick={()=>downloadReceipt(b,user?.name)}>📄 Receipt</button>}
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
      {/* PAYMENT MODAL */}
      {payModal&&(
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&!processing&&setPayModal(null)}>
          <div className="modal" style={{maxWidth:500}}>
            {paid?(
              <div style={{textAlign:'center',padding:'50px 32px'}}>
                <div style={{fontSize:68,marginBottom:16,animation:'tagIn .4s ease'}}>✅</div>
                <h3 style={{fontFamily:'DM Serif Display,serif',fontSize:'1.6rem',fontWeight:700,color:'var(--emerald-500)',marginBottom:8}}>Payment Successful!</h3>
                <p style={{color:'var(--slate-500)',fontSize:'.9rem'}}>₹{payModal.netPayable?.toLocaleString()} paid via {payMethod==='card'?'Card':payMethod==='upi'?'UPI':'Cash'}</p>
                <p style={{color:'var(--slate-400)',fontSize:'.8rem',marginTop:6,fontFamily:'IBM Plex Mono,monospace'}}>TXN-{Date.now().toString().slice(-8)}</p>
              </div>
            ):(
              <>
                <div className="modal-header">
                  <div><div className="modal-title">💳 Pay Invoice</div><div style={{fontSize:'.78rem',color:'var(--slate-400)',marginTop:2}}>{payModal.description}</div></div>
                  <button className="modal-close" onClick={()=>setPayModal(null)} disabled={processing}>✕</button>
                </div>
                <div className="modal-body">
                  {/* Summary */}
                  <div style={{background:'var(--indigo-50)',border:'1px solid var(--indigo-100)',borderRadius:12,padding:'14px 16px',marginBottom:18}}>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:'.85rem',marginBottom:5}}><span>Invoice</span><span style={{fontFamily:'IBM Plex Mono,monospace'}}>{payModal.invoiceNumber}</span></div>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:'.85rem',marginBottom:5}}><span>Amount</span><span>₹{(payModal.amount||0).toLocaleString()}</span></div>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:'.85rem',color:'var(--emerald-500)',marginBottom:5}}><span>Insurance</span><span>-₹{(payModal.insuranceCovered||0).toLocaleString()}</span></div>
                    <div style={{display:'flex',justifyContent:'space-between',fontWeight:700,fontSize:'1.05rem',color:'var(--indigo-700)',paddingTop:10,borderTop:'1px solid var(--teal-200)'}}><span>You Pay</span><span>₹{(payModal.netPayable||0).toLocaleString()}</span></div>
                  </div>
                  {/* Payment methods */}
                  <div className="form-label" style={{marginBottom:10}}>Select Payment Method</div>
                  <div style={{display:'flex',flexDirection:'column',gap:9,marginBottom:16}}>
                    {[['card','💳','Credit / Debit Card','Visa, Mastercard, RuPay supported'],['upi','📱','UPI Payment','GPay, PhonePe, Paytm, BHIM'],['cash','💵','Cash at Counter','Pay at hospital billing desk']].map(([id,ic,name,sub])=>(
                      <div key={id} className={`pay-method ${payMethod===id?'active':''}`} onClick={()=>setPayMethod(id)}>
                        <div className="pm-icon" style={{background:id==='card'?'var(--blue-100)':id==='upi'?'var(--violet-100)':'var(--emerald-100)'}}>{ic}</div>
                        <div style={{flex:1}}><div style={{fontWeight:700,fontSize:'.9rem'}}>{name}</div><div style={{fontSize:'.72rem',color:'var(--slate-500)'}}>{sub}</div></div>
                        <div style={{width:18,height:18,borderRadius:'50%',border:`2px solid ${payMethod===id?'var(--indigo-500)':'var(--border)'}`,background:payMethod===id?'var(--indigo-500)':'white',display:'flex',alignItems:'center',justifyContent:'center'}}>
                          {payMethod===id&&<div style={{width:8,height:8,borderRadius:'50%',background:'white'}}/>}
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Card form */}
                  {payMethod==='card'&&(
                    <div style={{background:'var(--bg)',border:'1px solid var(--border)',borderRadius:12,padding:16}}>
                      <div className="form-group"><label className="form-label">Card Number</label>
                        <input className="form-control" placeholder="1234 5678 9012 3456" maxLength={19} value={cardNum} onChange={e=>setCardNum(e.target.value.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim())} style={{fontFamily:'IBM Plex Mono,monospace',letterSpacing:'.05em'}} />
                      </div>
                      <div className="form-group"><label className="form-label">Cardholder Name</label>
                        <input className="form-control" placeholder="Name as on card" value={cardName} onChange={e=>setCardName(e.target.value)} />
                      </div>
                      <div className="form-grid-2">
                        <div className="form-group" style={{marginBottom:0}}><label className="form-label">Expiry MM/YY</label>
                          <input className="form-control" placeholder="MM / YY" maxLength={5} value={cardExpiry} onChange={e=>setCardExpiry(e.target.value.replace(/\D/g,'').replace(/^(\d{2})(\d)/,'$1/$2').slice(0,5))} style={{fontFamily:'IBM Plex Mono,monospace'}} />
                        </div>
                        <div className="form-group" style={{marginBottom:0}}><label className="form-label">CVV</label>
                          <input type="password" className="form-control" placeholder="•••" maxLength={4} value={cardCvv} onChange={e=>setCardCvv(e.target.value.replace(/\D/g,''))} style={{fontFamily:'IBM Plex Mono,monospace'}} />
                        </div>
                      </div>
                    </div>
                  )}
                  {/* UPI form */}
                  {payMethod==='upi'&&(
                    <div style={{background:'var(--bg)',border:'1px solid var(--border)',borderRadius:12,padding:16}}>
                      <div className="form-group" style={{marginBottom:12}}><label className="form-label">UPI ID</label>
                        <input className="form-control" placeholder="yourname@paytm / @oksbi / @upi" value={upiId} onChange={e=>setUpiId(e.target.value)} style={{fontFamily:'IBM Plex Mono,monospace'}} />
                      </div>
                      <div style={{display:'flex',gap:8}}>
                        {['GPay','PhonePe','Paytm','BHIM'].map(app=>(
                          <button key={app} className="btn btn-ghost btn-sm" style={{flex:1,justifyContent:'center',fontSize:'.72rem'}} onClick={()=>setUpiId(`user@${app.toLowerCase()}`)}>{app}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Cash info */}
                  {payMethod==='cash'&&(
                    <div style={{background:'var(--emerald-100)',border:'1px solid #86efac',borderRadius:12,padding:16,textAlign:'center'}}>
                      <div style={{fontSize:30,marginBottom:8}}>🏥</div>
                      <div style={{fontWeight:700,marginBottom:6}}>Visit Billing Counter</div>
                      <p style={{fontSize:'.82rem',color:'var(--slate-600)',lineHeight:1.6}}>Please visit the hospital billing desk with invoice: <strong style={{fontFamily:'IBM Plex Mono,monospace'}}>{payModal.invoiceNumber}</strong>. Open 24/7.</p>
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <button className="btn btn-ghost" onClick={()=>setPayModal(null)} disabled={processing}>Cancel</button>
                  <button className="btn btn-primary" style={{minWidth:160,justifyContent:'center'}} onClick={processPay} disabled={processing}>
                    {processing?<span style={{display:'flex',alignItems:'center',gap:8}}><div className="spinner" style={{width:16,height:16,borderWidth:2}}/>Processing…</span>
                      :payMethod==='cash'?'✅ Mark as Cash':` 💳 Pay ₹${(payModal.netPayable||0).toLocaleString()}`}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   PROFILE
═══════════════════════════════════════════ */
export function Profile({setTitle}) {
  const {user,profile,API} = useAuth();
  const [editing,setEditing] = useState(false);
  const [tab,setTab] = useState('personal');
  const [form,setForm] = useState({name:user?.name||'',phone:user?.phone||''});
  const [pForm,setPForm] = useState({height:profile?.height||178,weight:profile?.weight||72,bloodGroup:profile?.bloodGroup||'O+',address:profile?.address||'',allergies:(profile?.allergies||['Penicillin']).join(', '),chronicConditions:(profile?.chronicConditions||['Diabetes']).join(', ')});
  useEffect(()=>{setTitle?.('My Profile');},[]);
  const save=async()=>{
    try{
      await Promise.all([
        API.put('/patients/info',form),
        API.put('/patients/profile',{...pForm,allergies:pForm.allergies.split(',').map(s=>s.trim()),chronicConditions:pForm.chronicConditions.split(',').map(s=>s.trim())}),
      ]);
      toast.success('✅ Profile updated!'); setEditing(false);
    }catch{toast.error('Update failed');}
  };
  return (
    <div className="page">
      <div className="page-header mb-6"><h2>My Profile</h2><p>Manage your personal and medical information</p></div>
      <div style={{display:'flex',gap:6,marginBottom:22}}>
        {[['personal','👤 Personal'],['medical','🏥 Medical'],['security','🔒 Security']].map(([id,l])=>(
          <button key={id} className={`filter-pill ${tab===id?'active':''}`} onClick={()=>setTab(id)}>{l}</button>
        ))}
      </div>
      {tab==='personal'&&(
        <div className="grid-2">
          <div className="card">
            <div className="card-header"><div className="card-title">Personal Information</div>
              <button className="btn btn-ghost btn-sm" onClick={()=>editing?save():setEditing(true)}>{editing?'💾 Save':'✏️ Edit'}</button>
            </div>
            <div className="card-body">
              <div className="flex-center" style={{marginBottom:22,paddingBottom:18,borderBottom:'1px solid var(--border)'}}>
                <div className="avatar-sm" style={{width:64,height:64,fontSize:22}}>{user?.name?.slice(0,2).toUpperCase()}</div>
                <div><div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.2rem',fontWeight:700}}>{user?.name}</div>
                  <div style={{color:'var(--indigo-600)',fontSize:'.82rem',fontWeight:600}}>{user?.email}</div></div>
              </div>
              {[['Full Name',form.name,v=>setForm(p=>({...p,name:v})),true],['Email',user?.email||'',null,false],['Phone',form.phone,v=>setForm(p=>({...p,phone:v})),true]].map(([l,v,s,editable])=>(
                <div className="form-group" key={l}><label className="form-label">{l}</label>
                  <input className="form-control" value={v} onChange={e=>s?.(e.target.value)} readOnly={!editing||!editable} style={{background:!editing||!editable?'var(--bg)':'white'}} />
                </div>
              ))}
            </div>
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:18}}>
            <div className="card"><div className="card-header"><div className="card-title">Emergency Contact</div></div>
              <div className="card-body">
                <div style={{background:'var(--indigo-50)',border:'1px solid var(--indigo-100)',borderRadius:12,padding:'14px 16px'}}>
                  <div style={{fontWeight:700,marginBottom:3}}>{profile?.emergencyContact?.name||'Priya Kumar'}</div>
                  <div style={{fontSize:'.78rem',color:'var(--indigo-600)',fontWeight:600,marginBottom:5}}>{profile?.emergencyContact?.relation||'Spouse'}</div>
                  <div style={{fontFamily:'IBM Plex Mono,monospace',fontSize:'.88rem'}}>{profile?.emergencyContact?.phone||'+91 98765 11111'}</div>
                </div>
              </div>
            </div>
            <div className="card"><div className="card-header"><div className="card-title">Insurance</div></div>
              <div className="card-body">
                <div style={{background:'linear-gradient(135deg,var(--indigo-50),var(--bg-2))',border:'1px solid var(--indigo-100)',borderRadius:12,padding:16}}>
                  <div style={{fontWeight:700,marginBottom:4}}>{profile?.insurance?.provider||'Star Health Insurance'}</div>
                  <div style={{fontSize:'.78rem',color:'var(--slate-500)',marginBottom:12}}>{profile?.insurance?.policyNumber||'SH-2345-XXXXX'}</div>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:9,fontSize:'.82rem'}}>
                    {[['Coverage','₹5,00,000'],['Valid Till','Dec 2025'],['Type','Family Floater'],['Claimed','₹1,20,000']].map(([k,v])=>(
                      <div key={k}><span style={{color:'var(--slate-400)'}}>{k}:</span> <strong>{v}</strong></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {tab==='medical'&&(
        <div className="grid-2">
          <div className="card"><div className="card-header"><div className="card-title">Medical Info</div>
              <button className="btn btn-ghost btn-sm" onClick={()=>editing?save():setEditing(true)}>{editing?'💾 Save':'✏️ Edit'}</button>
            </div>
            <div className="card-body">
              <div className="form-grid-2">
                {[['Height (cm)','height','number'],['Weight (kg)','weight','number']].map(([l,k,t])=>(
                  <div className="form-group" key={l}><label className="form-label">{l}</label>
                    <input type={t} className="form-control" value={pForm[k]} onChange={e=>setPForm(p=>({...p,[k]:e.target.value}))} readOnly={!editing} style={{background:!editing?'var(--bg)':'white'}} />
                  </div>
                ))}
              </div>
              <div className="form-group"><label className="form-label">Blood Group</label>
                <select className="form-control" value={pForm.bloodGroup} onChange={e=>setPForm(p=>({...p,bloodGroup:e.target.value}))} disabled={!editing}>
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g=><option key={g}>{g}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Allergies</label>
                <input className="form-control" value={pForm.allergies} onChange={e=>setPForm(p=>({...p,allergies:e.target.value}))} readOnly={!editing} style={{background:!editing?'var(--bg)':'white'}} placeholder="Comma separated" />
              </div>
              <div className="form-group"><label className="form-label">Chronic Conditions</label>
                <input className="form-control" value={pForm.chronicConditions} onChange={e=>setPForm(p=>({...p,chronicConditions:e.target.value}))} readOnly={!editing} style={{background:!editing?'var(--bg)':'white'}} placeholder="Comma separated" />
              </div>
            </div>
          </div>
          <div className="card"><div className="card-header"><div className="card-title">Current Vitals</div><span className="badge badge-green">Normal</span></div>
            <div className="card-body">
              {[['❤️','Heart Rate','var(--rose-500)',`${profile?.vitals?.heartRate||72} bpm`],
                ['🩸','Blood Pressure','var(--rose-400)',`${profile?.vitals?.bloodPressureSystolic||118}/${profile?.vitals?.bloodPressureDiastolic||76} mmHg`],
                ['🌡️','Temperature','var(--amber-500)',`${profile?.vitals?.temperature||98.4}°F`],
                ['💨','SpO₂','var(--blue-500)',`${profile?.vitals?.spO2||98}%`],
                ['🏃','Resp. Rate','var(--emerald-500)',`${profile?.vitals?.respiratoryRate||16} /min`],
              ].map(([ic,l,col,v])=>(
                <div key={l} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
                  <div style={{width:34,height:34,borderRadius:9,background:'var(--bg)',border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,flexShrink:0}}>{ic}</div>
                  <div style={{flex:1,fontWeight:600,fontSize:'.85rem'}}>{l}</div>
                  <div style={{fontFamily:'IBM Plex Mono,monospace',fontWeight:700,color:col,fontSize:'.88rem'}}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {tab==='security'&&(
        <div className="card" style={{maxWidth:460}}>
          <div className="card-header"><div className="card-title">🔒 Change Password</div></div>
          <div className="card-body">
            <div className="form-group"><label className="form-label">Current Password</label><input type="password" className="form-control" placeholder="••••••••" /></div>
            <div className="form-group"><label className="form-label">New Password</label><input type="password" className="form-control" placeholder="••••••••" /></div>
            <div className="form-group"><label className="form-label">Confirm New Password</label><input type="password" className="form-control" placeholder="••••••••" /></div>
            <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} onClick={()=>toast.success('🔒 Password updated!')}>Update Password</button>
            <div style={{marginTop:20,padding:14,background:'var(--bg)',border:'1px solid var(--border)',borderRadius:10}}>
              <div style={{fontWeight:700,marginBottom:8,fontSize:'.88rem'}}>🛡️ Account Security</div>
              {[['Last Login','Today, 10:23 AM'],['2-Factor Auth','Not Enabled'],['Session','Active — This Device']].map(([k,v])=>(
                <div key={k} style={{display:'flex',justifyContent:'space-between',fontSize:'.82rem',padding:'6px 0',borderBottom:'1px solid var(--border)'}}><span style={{color:'var(--slate-500)'}}>{k}</span><strong>{v}</strong></div>
              ))}
              <button className="btn btn-outline btn-sm" style={{width:'100%',justifyContent:'center',marginTop:10}} onClick={()=>toast.success('📱 2FA setup coming soon!')}>Enable 2-Factor Auth</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LabReports;
