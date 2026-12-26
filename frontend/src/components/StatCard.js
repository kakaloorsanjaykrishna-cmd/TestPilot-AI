
import { TrendingUp } from "lucide-react";

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div className={`stat-icon ${color}`}>
          <Icon size={21} />
        </div>
        <span className="stat-description">{description}</span>
      </div>

      <h2>{value}</h2>
      <p>{title}</p>
    </div>
  );
}
