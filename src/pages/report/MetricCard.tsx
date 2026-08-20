import { MetricDeatil } from "./MetricDetail"
import { MetricHeader } from "./MetricHeader"

export const MetricCard = () => {
    return (
        <article className="metric-detail metric-detail--warn">
            <MetricHeader />
            <div className="check-list">
                <MetricDeatil />
                <MetricDeatil />
                <MetricDeatil />
            </div>
        </article>
    )
}