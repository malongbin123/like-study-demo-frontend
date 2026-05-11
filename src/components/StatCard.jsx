export default function StatCard({ title, value, desc, icon: Icon, trend }) {
  return (
    <div className="stat-card">
      <div className="stat-card-header">
        <div>
          <p>{title}</p>
          <h2>{value}</h2>
        </div>
        {Icon && (
          <div className="stat-icon">
            <Icon size={22} />
          </div>
        )}
      </div>

      <div className="stat-footer">
        <span className="trend">{trend}</span>
        <span>{desc}</span>
      </div>
    </div>
  );
}