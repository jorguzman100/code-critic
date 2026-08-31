export const MetricHeader = ({ label, focus, score }) => {
    return (
        <summary className="metric-heading">
            {/* Keep the score on the left, matching the Overall layout. */}
            <span className="metric-value">
                {score.scored === 0
                    ? "Manual"
                    : `${score.percentage}%`
                }
            </span>

            <span className="metric-heading__title">
                <strong
                    className="help-term"
                    tabIndex={0}
                    data-help={focus}
                >
                    {label}
                </strong>

                <small>
                    {score.passed} passed ·{" "}
                    {score.failed} failed
                </small>
            </span>
        </summary>
    )
}