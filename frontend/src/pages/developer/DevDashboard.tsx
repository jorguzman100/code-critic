import { DevDashboardDetail } from "./DevDashboardDetail"

export const DevDashboard = ({ cards }) => {
    console.log('cards: ', cards)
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