import { MetricDeatil } from "./MetricDetail"
import { MetricHeader } from "./MetricHeader"

export const MetricCard = ({ metric }) => {
    return (
        <article className={`metric-detail metric-detail--${metric.score.tone}`}>
            <MetricHeader
                label={metric.label}
                focus={metric.focus}
                score={metric.score}
            />

            <div className="check-list">
                {metric.checks.map((check, index) => (
                    <MetricDeatil 
                    key={`${metric.name}-${index}`}
                    check={check}
                    />
                ))}
            </div>
        </article>
    )
}