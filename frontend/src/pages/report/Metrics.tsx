import { MetricCard } from "./MetricCard"
import type { ReportMetric } from "../../types"

type MetricsProps = {
    metrics: ReportMetric[]
}

export const Metrics = ({ metrics }: MetricsProps) => {
    return (
        <div className="metric-detail-grid">
            {metrics.map(metric => (
                <MetricCard key={metric.name} metric={metric} />
            ))}
        </div>
    )
}
