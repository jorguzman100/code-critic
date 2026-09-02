import type { DashboardCard } from "../../types"

export const DevDashboardDetail = ({
    title,
    value,
    description,
    details,
    tone
}: DashboardCard) => {
    return (
        <div className={`dev-card dev-card--${tone}`}>
            <strong>{title}</strong>
            <span>{value}</span>
            <p>{description}</p>

            {details && (
                <details>
                    <summary>Show validation details</summary>
                    <p>{details}</p>
                </details>
            )}
        </div>
    )
}
