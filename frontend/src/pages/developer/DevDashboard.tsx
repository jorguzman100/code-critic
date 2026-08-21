import { DevDashboardDetail } from "./DevDashboardDetail"

export const DevDashboard = () => {
    return (
        <article className="dev-dashboard">
            <div className="stage-head">
                <strong>Post-Processing Dashboard</strong>
            </div>

            <div className="dev-grid">
                <DevDashboardDetail />
                <DevDashboardDetail />
                <DevDashboardDetail />
                <DevDashboardDetail />
                <DevDashboardDetail />
                <DevDashboardDetail />
            </div>
        </article>
    )
}