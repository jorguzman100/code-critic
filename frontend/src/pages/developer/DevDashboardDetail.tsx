export const DevDashboardDetail = ({ title, value, description, tone }) => {
    return (
        <div className={`dev-card dev-card--${tone}`}>
            <strong>{title}</strong>
            <span>{value}</span>
            <p>{description}</p>
        </div>
    )
}