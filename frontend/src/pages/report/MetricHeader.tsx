import type { ReportScore } from "../../types"

type MetricHeaderProps = {
    label: string
    focus: string
    score: ReportScore
}

export const MetricHeader = ({ label, focus, score }: MetricHeaderProps) => {
    return (
        <summary className="metric-heading">
            <span className="metric-value">
                {score.scored === 0
                    ? "Not scored"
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
