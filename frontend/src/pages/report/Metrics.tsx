import { MetricCard } from "./MetricCard"

export const Metrics = ({ metrics }) => {
    return (
        <div className="metric-detail-grid">
            {metrics.map(metric => (
                <MetricCard key={metric.name} metric={metric} />
            ))}
        </div>
    )
}