import { Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { Sidebar, Topbar } from '../common/Layout';
import DarkVeil from '../common/DarkVeil';
import Dashboard      from './Dashboard';
import SymptomChecker from './SymptomChecker';
import Appointments   from './Appointments';
import FindDoctors    from './FindDoctors';
import LabReports     from './LabReports';
import Pharmacy       from './Pharmacy';
import HealthRecords  from './HealthRecords';
import Emergency      from './Emergency';
import Billing        from './Billing';
import Profile        from './Profile';
import MyPrescriptions from './MyPrescriptions';

const NAV = [
  { label:'Overview', items:[
    { icon:'◉', label:'Dashboard',        path:'/dashboard' },
    { icon:'◈', label:'Symptom Checker',  path:'/symptoms', badge:'AI', badgeClass:'amber' },
    { icon:'◎', label:'Appointments',     path:'/appointments', badge:'3' },
  ]},
  { label:'Medical', items:[
    { icon:'◆', label:'Find Doctors',     path:'/doctors' },
    { icon:'⬡', label:'Lab Reports',      path:'/lab-reports', badge:'2', badgeClass:'rose' },
    { icon:'◇', label:'Prescriptions',    path:'/prescriptions' },
    { icon:'💊', label:'Pharmacy',        path:'/pharmacy' },
    { icon:'📁', label:'Health Records',  path:'/records' },
  ]},
  { label:'Services', items:[
    { icon:'🚨', label:'Emergency',       path:'/emergency' },
    { icon:'💳', label:'Billing',         path:'/billing', badge:'₹1,980', badgeClass:'rose' },
    { icon:'👤', label:'My Profile',      path:'/profile' },
  ]},
];

export default function PatientApp() {
  const [pageTitle, setPageTitle] = useState('Dashboard');
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar navItems={NAV} basePath="/patient" collapsed={collapsed} onToggle={() => setCollapsed(v => !v)} />
      <div className="main-wrapper">
        <DarkVeil className="app-bg" />
        <Topbar title={pageTitle} />
        <div className="page-content">
          <Routes>
            <Route path="dashboard"     element={<Dashboard       setTitle={setPageTitle} />} />
            <Route path="symptoms"      element={<SymptomChecker  setTitle={setPageTitle} />} />
            <Route path="appointments"  element={<Appointments    setTitle={setPageTitle} />} />
            <Route path="doctors"       element={<FindDoctors     setTitle={setPageTitle} />} />
            <Route path="lab-reports"   element={<LabReports      setTitle={setPageTitle} />} />
            <Route path="prescriptions" element={<MyPrescriptions setTitle={setPageTitle} />} />
            <Route path="pharmacy"      element={<Pharmacy        setTitle={setPageTitle} />} />
            <Route path="records"       element={<HealthRecords   setTitle={setPageTitle} />} />
            <Route path="emergency"     element={<Emergency       setTitle={setPageTitle} />} />
            <Route path="billing"       element={<Billing         setTitle={setPageTitle} />} />
            <Route path="profile"       element={<Profile         setTitle={setPageTitle} />} />
            <Route path="*"             element={<Navigate to="dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
