import { MetricDeatil } from "./MetricDetail"
import { MetricHeader } from "./MetricHeader"

export const MetricCard = ({ metric }) => {
    return (
        <details
            className={
                `metric-detail metric-detail--${metric.score.tone}`
            }
        >
            <MetricHeader
                label={metric.label}
                focus={metric.focus}
                score={metric.score}
            />

            <div className="check-list">
                {metric.checks.map(check => (
                    <MetricDeatil
                        key={check.audit_id}
                        check={check}
                    />
                ))}
            </div>
        </details>
    )
}