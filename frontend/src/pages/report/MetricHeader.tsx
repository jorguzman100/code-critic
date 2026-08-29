export const MetricHeader = ({ label, focus, score }) => {
    return (
        <header className="metric-heading">
            <strong className="help-term" tabIndex={0} data-help={focus} >
                {label}
            </strong>
            <span className="metric-value">
                {score.applicable === 0 ? ('Needs review') : (
                    <>
                        {score.passed} / {score.applicable}
                        {" · "}
                        {score.percentage}%
                    </>
                )}
            </span>
        </header>
    )
}