import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const INIT_NOTIFS = [
  { id:1, type:'appointment', icon:'📅', title:'Appointment Confirmed',  msg:'Dr. R. Sharma confirmed your appointment at 10:00 AM tomorrow.',     time:'2 min ago',   unread:true  },
  { id:2, type:'lab',         icon:'🧪', title:'Lab Report Ready',       msg:'Your CBC blood test results are now available.',                      time:'1 hour ago',  unread:true  },
  { id:3, type:'medicine',    icon:'💊', title:'Refill Reminder',        msg:'Atorvastatin 10mg refill due in 5 days.',                             time:'3 hours ago', unread:true  },
  { id:4, type:'billing',     icon:'💳', title:'Payment Due',            msg:'Invoice #INV-2025-042 of ₹840 is pending. Pay before Feb 28.',        time:'Yesterday',   unread:false },
  { id:5, type:'appointment', icon:'✅', title:'Appointment Completed',  msg:'Consultation with Dr. Sunita Gupta marked complete.',                 time:'2 days ago',  unread:false },
  { id:6, type:'system',      icon:'💡', title:'Health Tip',             msg:'Stay hydrated! Drink at least 8 glasses of water daily.',             time:'2 days ago',  unread:false },
  { id:7, type:'lab',         icon:'⚠️', title:'Abnormal Result Alert',  msg:'WBC count slightly elevated — follow up with Dr. Sharma.',           time:'3 days ago',  unread:false },
];

const TYPE_BG = {
  appointment: 'var(--indigo-50)',
  lab:         'var(--sky-50)',
  medicine:    'var(--amber-50)',
  billing:     'var(--rose-50)',
  system:      'var(--violet-50)',
};

/* ════════════════════════════════════
   SIDEBAR
════════════════════════════════════ */
export function Sidebar({ navItems, basePath, collapsed, onToggle }) {
  const { user, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const initials  = user?.name?.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || 'U';
  const isActive  = path => location.pathname === `${basePath}${path}` || location.pathname.startsWith(`${basePath}${path}/`);

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  return (
    <aside className={`sidebar ${collapsed ? 'sb-collapsed' : ''}`}>

      {/* ── Collapse Toggle ── */}
      <button
        className="sb-toggle"
        onClick={onToggle}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? '▶' : '◀'}
      </button>

      {/* ── Logo ── */}
      <div className="sb-logo">
        <div className="sb-logo-icon">🏥</div>
        <div className="sb-logo-text">
          <h1>Medi<span>Care</span></h1>
          <p>Health Management Pro</p>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav className="sb-nav">
        {navItems.map((section, si) => (
          <div key={si} style={{ marginBottom: 4 }}>
            <div className="sb-section-label">{section.label}</div>
            {section.items.map(item => (
              <div
                key={item.path}
                className={`sb-item ${isActive(item.path) ? 'active' : ''}`}
                data-label={item.label}
                onClick={() => navigate(`${basePath}${item.path}`)}
              >
                <span className="sb-icon">{item.icon}</span>
                <span className="sb-label">{item.label}</span>
                {item.badge && (
                  <span className={`sb-badge ${item.badgeClass || ''}`}>{item.badge}</span>
                )}
              </div>
            ))}
          </div>
        ))}
      </nav>

      {/* ── User Footer ── */}
      <div className="sb-footer">
        <div
          className="sb-user"
          onClick={handleLogout}
          title={collapsed ? `${user?.name} — Logout` : 'Click to logout'}
        >
          <div className="avatar-sm">{initials}</div>
          <div className="sb-user-text">
            <div style={{ fontSize:'.78rem', fontWeight:700, color:'var(--slate-800)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {user?.name}
            </div>
            <div style={{ fontSize:'.64rem', color:'var(--warm-400)', textTransform:'capitalize' }}>
              {user?.role} · Click to logout
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

/* ════════════════════════════════════
   TOPBAR
════════════════════════════════════ */
export function Topbar({ title }) {
  const { user } = useAuth();
  const initials      = user?.name?.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || 'U';
  const [showNotif, setShowNotif] = useState(false);
  const [notifs, setNotifs]       = useState(INIT_NOTIFS);
  const [filter, setFilter]       = useState('All');
  const [search, setSearch]       = useState('');

  const unreadCount  = notifs.filter(n => n.unread).length;
  const markRead     = id  => setNotifs(p => p.map(n => n.id === id ? { ...n, unread: false } : n));
  const markAllRead  = ()  => setNotifs(p => p.map(n => ({ ...n, unread: false })));
  const clearAll     = ()  => { setNotifs([]); setShowNotif(false); toast.success('Notifications cleared'); };

  const filterMap = { All:'all', Appointments:'appointment', Lab:'lab', Medicines:'medicine', Billing:'billing' };
  const filtered  = notifs.filter(n => filterMap[filter] === 'all' || n.type === filterMap[filter]);

  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') setShowNotif(false); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <>
      <header className="topbar">
        <span className="topbar-title">{title}</span>

        {/* Search */}
        <div className="topbar-search">
          <span style={{ color:'var(--warm-400)', flexShrink:0 }}>🔍</span>
          <input
            placeholder="Search doctors, symptoms, medicines…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && search.trim()) { toast(`Searching "${search}"…`); setSearch(''); } }}
          />
          {search && <span style={{ cursor:'pointer', color:'var(--warm-400)', fontSize:11, flexShrink:0 }} onClick={() => setSearch('')}>✕</span>}
        </div>

        {/* Action buttons */}
        <div style={{ display:'flex', alignItems:'center', gap:7 }}>
          {/* Bell */}
          <div className="tb-btn" onClick={() => setShowNotif(v => !v)} style={{ position:'relative' }}>
            🔔
            {unreadCount > 0 && (
              <div style={{ position:'absolute', top:-4, right:-4, width:18, height:18, background:'var(--rose-500)', borderRadius:'50%', fontSize:'.55rem', fontWeight:700, color:'white', display:'flex', alignItems:'center', justifyContent:'center', border:'2px solid var(--bg)' }}>
                {unreadCount}
              </div>
            )}
          </div>

          {/* Chat */}
          <div className="tb-btn" onClick={() => toast('💬 Live chat with your doctor — available after booking')}>💬</div>

          {/* Help */}
          <div className="tb-btn" onClick={() => toast('❓ Support: 1800-XXX-XXXX | support@medicare.com')}>❓</div>

          {/* Avatar */}
          <div
            className="avatar-sm"
            title={user?.name}
            style={{ cursor:'pointer', marginLeft:4 }}
          >
            {initials}
          </div>
        </div>
      </header>

      {/* ── Notification Panel ── */}
      {showNotif && (
        <>
          <div className="notif-overlay" onClick={() => setShowNotif(false)} />
          <div className="notif-panel">

            {/* Header */}
            <div className="notif-header">
              <div>
                <div style={{ fontFamily:'Cormorant Garamond,serif', fontSize:'1.1rem', fontWeight:700 }}>Notifications</div>
                <div style={{ fontSize:'.68rem', color:'var(--warm-400)', marginTop:1 }}>
                  {unreadCount} unread · {notifs.length} total
                </div>
              </div>
              <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                <button className="btn btn-ghost btn-sm" style={{ padding:'4px 9px', fontSize:'.7rem' }} onClick={markAllRead}>
                  Mark all read
                </button>
                <button className="modal-close" onClick={() => setShowNotif(false)}>✕</button>
              </div>
            </div>

            {/* Filter tabs */}
            <div style={{ display:'flex', gap:5, padding:'9px 12px', borderBottom:'1px solid var(--border)', overflowX:'auto', flexShrink:0 }}>
              {['All','Appointments','Lab','Medicines','Billing'].map(f => (
                <div
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    padding:'3px 10px', borderRadius:20,
                    background: filter === f ? 'var(--teal-500)' : 'var(--bg)',
                    border: `1px solid ${filter === f ? 'var(--teal-500)' : 'var(--border)'}`,
                    fontSize:'.68rem', fontWeight:600, cursor:'pointer', whiteSpace:'nowrap',
                    color: filter === f ? 'white' : 'var(--slate-600)', flexShrink:0,
                    transition:'all .14s',
                  }}
                >
                  {f}
                </div>
              ))}
            </div>

            {/* List */}
            <div className="notif-list">
              {filtered.length === 0 ? (
                <div style={{ textAlign:'center', padding:40, color:'var(--warm-400)' }}>
                  <div style={{ fontSize:36, marginBottom:8 }}>🔕</div>
                  <p>Nothing here</p>
                </div>
              ) : filtered.map(n => (
                <div
                  key={n.id}
                  className={`notif-item ${n.unread ? 'unread' : ''}`}
                  style={{ background: n.unread ? (TYPE_BG[n.type] || 'white') : 'white' }}
                  onClick={() => markRead(n.id)}
                >
                  <div style={{ display:'flex', gap:10 }}>
                    <div style={{ width:36, height:36, borderRadius:10, background:'var(--bg)', border:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>
                      {n.icon}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:2 }}>
                        <span style={{ fontWeight:700, fontSize:'.8rem', color:'var(--slate-900)' }}>{n.title}</span>
                        {n.unread && <div className="notif-dot" />}
                      </div>
                      <p style={{ fontSize:'.76rem', color:'var(--slate-500)', lineHeight:1.45 }}>{n.msg}</p>
                      <div style={{ fontSize:'.64rem', color:'var(--warm-400)', marginTop:3 }}>{n.time}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div style={{ padding:'9px 12px', borderTop:'1px solid var(--border)', flexShrink:0 }}>
              <button className="btn btn-ghost" style={{ width:'100%', justifyContent:'center', fontSize:'.78rem' }} onClick={clearAll}>
                🗑️ Clear All
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
