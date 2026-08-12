import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const SAMPLE_PRESCRIPTIONS = [
  {
    id: 'RX001',
    doctor: 'Dr. R. Sharma',
    date: 'Feb 20, 2025',
    diagnosis: 'Hypertension + Type 2 Diabetes',
    sentBy: 'Doctor',
    status: 'active',
    meds: [
      { name: 'Metformin 500mg', dosage: '1 tab', freq: 'Twice daily', duration: '3 months' },
      { name: 'Lisinopril 5mg',  dosage: '1 tab', freq: 'Once daily',  duration: 'Ongoing' },
    ],
  },
  {
    id: 'RX002',
    doctor: 'Dr. P. Mehta',
    date: 'Feb 15, 2025',
    diagnosis: 'Migraine Prophylaxis',
    sentBy: 'Doctor',
    status: 'active',
    meds: [
      { name: 'Propranolol 40mg', dosage: '1 tab', freq: 'Once daily',  duration: '2 months' },
      { name: 'Sumatriptan 50mg', dosage: '1 tab', freq: 'As needed',   duration: '30 days' },
    ],
  },
  {
    id: 'RX003',
    doctor: 'Dr. A. Khan',
    date: 'Jan 10, 2025',
    diagnosis: 'Vitamin D Deficiency',
    sentBy: 'Doctor',
    status: 'completed',
    meds: [
      { name: 'Vitamin D3 1000IU', dosage: '1 cap', freq: 'Once daily', duration: '2 months' },
    ],
  },
];

export default function MyPrescriptions({ setTitle }) {
  const { API } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [viewRx, setViewRx] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTitle?.('My Prescriptions');
    API.get('/patients/prescriptions')
      .then(r => setPrescriptions(r.data.data?.length ? r.data.data : SAMPLE_PRESCRIPTIONS))
      .catch(() => setPrescriptions(SAMPLE_PRESCRIPTIONS))
      .finally(() => setLoading(false));
  }, []);

  const downloadRx = (rx) => {
    const rows = rx.meds.map((m, i) =>
      `<tr><td>${i+1}</td><td><strong>${m.name}</strong></td><td>${m.dosage}</td><td>${m.freq}</td><td>${m.duration}</td></tr>`
    ).join('');
    const html = `<!DOCTYPE html><html><head><title>Prescription ${rx.id}</title>
    <style>body{font-family:DM Sans,sans-serif;padding:40px;max-width:700px;margin:auto;color:#1c1510}
    h1{color:#4f46e5;font-family:serif;font-style:italic}
    table{width:100%;border-collapse:collapse;margin-top:14px}
    th,td{border:1px solid #e8e2d9;padding:10px 14px;text-align:left}
    th{background:#eef2ff;font-size:.72rem;text-transform:uppercase;letter-spacing:.1em}
    .sig{margin-top:40px;display:flex;justify-content:space-between}
    .sig div{border-top:1px solid #94a3b8;padding-top:6px;font-size:.8rem;color:#64748b;width:200px}
    </style></head><body>
    <h1>MediCare Plus — Prescription</h1>
    <p>Patient: <strong>${'Patient'}</strong> &nbsp;|&nbsp; Doctor: <strong>${rx.doctor}</strong> &nbsp;|&nbsp; Date: ${rx.date} &nbsp;|&nbsp; Rx: <strong>${rx.id}</strong></p>
    <div style="padding:12px;background:#eef2ff;border-radius:8px;margin:16px 0"><strong>Diagnosis:</strong> ${rx.diagnosis}</div>
    <table><thead><tr><th>#</th><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th></tr></thead>
    <tbody>${rows}</tbody></table>
    <div class="sig"><div>Doctor Signature</div><div>Date: ${rx.date}</div></div>
    </body></html>`;
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([html], { type: 'text/html' })),
      download: `Prescription-${rx.id}.html`,
    });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    toast.success('Prescription downloaded!');
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const active = prescriptions.filter(r => r.status === 'active');
  const completed = prescriptions.filter(r => r.status === 'completed');

  return (
    <div className="page">
      <div className="flex-between mb-6">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h2>My Prescriptions</h2>
          <p>Prescriptions sent to you by your doctors</p>
        </div>
      </div>

      <div className="grid-4 mb-6">
        {[
          ['💊', 'var(--indigo-50)', 'var(--indigo-600)', prescriptions.length, 'Total Rx'],
          ['✅', 'var(--emerald-50,#ECFDF5)', 'var(--emerald-500)', active.length, 'Active'],
          ['🏁', 'var(--amber-50)', 'var(--amber-600)', completed.length, 'Completed'],
          ['🔔', 'var(--rose-50)', 'var(--rose-500)', active.reduce((s,r) => s+r.meds.length, 0), 'Total Medicines'],
        ].map(([ic, bg, col, v, l]) => (
          <div className="stat-card" key={l}>
            <div className="sc-icon" style={{ background: bg, color: col }}>{ic}</div>
            <div className="sc-val">{v}</div>
            <div className="sc-lbl">{l}</div>
          </div>
        ))}
      </div>

      {active.length > 0 && (
        <>
          <div className="section-heading">Active Prescriptions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
            {active.map(rx => (
              <div className="card" key={rx.id}>
                <div className="card-body" style={{ padding: '16px 20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, paddingBottom: 10, borderBottom: '1.5px solid var(--border)' }}>
                    <div>
                      <div style={{ fontFamily: 'DM Serif Display,serif', fontSize: '1rem', fontStyle: 'italic' }}>
                        Prescribed by {rx.doctor}
                      </div>
                      <div style={{ fontSize: '.76rem', color: 'var(--warm-400)', marginTop: 2 }}>
                        Rx ID: {rx.id} · {rx.date}
                      </div>
                      <div style={{ fontSize: '.83rem', color: 'var(--indigo-600)', fontWeight: 600, marginTop: 4 }}>
                        Dx: {rx.diagnosis}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                      <span className="badge badge-green">Active</span>
                      <button className="btn btn-outline btn-sm" onClick={() => setViewRx(rx)}>View</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => downloadRx(rx)}>⬇ Download</button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {rx.meds.map((m, i) => (
                      <div key={i} className="med-row">
                        <div className="med-icon">💊</div>
                        <div style={{ flex: 1 }}>
                          <strong>{m.name}</strong> — {m.dosage}, {m.freq}
                        </div>
                        <span className="badge badge-indigo">{m.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {completed.length > 0 && (
        <>
          <div className="section-heading">Completed Prescriptions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {completed.map(rx => (
              <div className="card" key={rx.id} style={{ opacity: 0.8 }}>
                <div className="card-body" style={{ padding: '14px 18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '.88rem' }}>
                        {rx.doctor} — {rx.diagnosis}
                      </div>
                      <div style={{ fontSize: '.75rem', color: 'var(--warm-400)', marginTop: 2 }}>
                        {rx.id} · {rx.date} · {rx.meds.length} medicine{rx.meds.length > 1 ? 's' : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 7 }}>
                      <span className="badge badge-gray">Completed</span>
                      <button className="btn btn-ghost btn-sm" onClick={() => downloadRx(rx)}>⬇</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* View Modal */}
      {viewRx && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setViewRx(null)}>
          <div className="modal" style={{ maxWidth: 580 }}>
            <div className="modal-header">
              <div>
                <div className="modal-title">💊 Prescription Details</div>
                <div style={{ fontSize: '.76rem', color: 'var(--warm-400)', marginTop: 2 }}>
                  {viewRx.id} · {viewRx.date}
                </div>
              </div>
              <button className="modal-close" onClick={() => setViewRx(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ padding: '13px 15px', background: 'var(--indigo-50)', border: '1.5px solid var(--indigo-100)', borderRadius: 10, marginBottom: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {[['Doctor', viewRx.doctor], ['Date', viewRx.date], ['Diagnosis', viewRx.diagnosis], ['Status', viewRx.status]].map(([k, v]) => (
                    <div key={k}>
                      <div style={{ fontSize: '.64rem', textTransform: 'uppercase', letterSpacing: '.1em', color: 'var(--warm-400)', fontWeight: 700 }}>{k}</div>
                      <div style={{ fontWeight: 700, fontSize: '.85rem', textTransform: 'capitalize' }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: '.84rem', marginBottom: 10 }}>Medicines Prescribed</div>
              {viewRx.meds.map((m, i) => (
                <div key={i} className="med-row">
                  <div className="med-icon">💊</div>
                  <div style={{ flex: 1 }}>
                    <strong>{m.name}</strong>
                    <div style={{ fontSize: '.75rem', color: 'var(--warm-400)', marginTop: 2 }}>
                      {m.dosage} · {m.freq}
                    </div>
                  </div>
                  <span className="badge badge-indigo">{m.duration}</span>
                </div>
              ))}
              <div style={{ marginTop: 14, padding: '10px 14px', background: 'var(--amber-50)', border: '1px solid var(--amber-200)', borderRadius: 8, fontSize: '.78rem', color: 'var(--amber-700)' }}>
                ⚠️ Follow the prescribed dosage. Consult your doctor before stopping medication.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setViewRx(null)}>Close</button>
              <button className="btn btn-outline" onClick={() => { downloadRx(viewRx); setViewRx(null); }}>⬇ Download</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
