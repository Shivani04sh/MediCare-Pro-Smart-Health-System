import './HospitalBg.css';

export default function HospitalBg({ className = '' }) {
  return (
    <div className={`hospital-bg-container ${className}`}>
      <div className="hospital-bg-image" />
      <div className="hospital-bg-overlay" />
    </div>
  );
}
