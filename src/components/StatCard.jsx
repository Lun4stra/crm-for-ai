function StatCard({ title, value, hint, color }) {
  return (
    <div className="stat-card" style={{ borderTopColor: color }}>
      <div className="stat-title">{title}</div>
      <div className="stat-value">{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  )
}

export default StatCard
