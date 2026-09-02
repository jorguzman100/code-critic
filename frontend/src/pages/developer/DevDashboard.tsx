import { DevDashboardDetail } from "./DevDashboardDetail"
import type { DashboardCard } from "../../types"

type DevDashboardProps = {
    cards: DashboardCard[]
}

export const DevDashboard = ({ cards }: DevDashboardProps) => {
    return (
        <article className="dev-dashboard">
            <div className="stage-head">
                <strong>Post-Processing Dashboard</strong>
            </div>

            <div className="dev-grid">
                {cards.map(card => (
                    <DevDashboardDetail key={card.title} {...card}/>
                ))}
            </div>
        </article>
    )
}
