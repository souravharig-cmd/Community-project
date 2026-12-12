export default function StatCard({ label, value, subtext, icon: Icon, highlight = false }) {
  return (
    <div className={`stat-card ${highlight ? 'card-sage' : ''}`}>
      <div className="stat-top">
        <span>{label}</span>
        {Icon && <Icon size={18} color="#2D6A4F" />}
      </div>
      <div className="stat-value">{value}</div>
      {subtext && <div className="stat-sub">{subtext}</div>}
    </div>
  );
}
