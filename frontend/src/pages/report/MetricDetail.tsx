export const MetricDeatil = ({ check }) => {
    let tone

    switch (check.status) {
        case "pass":
            tone = "pass"
            break
        case "needs_work":
            tone = "fail"
            break
        case "confirmed_issue":
            tone = "danger"
            break
        case "review":
            tone = "review"
            break
        default:
            tone = "neutral"
    }

    const statusLabel = check.status.replaceAll("_", " ")
    let lineLabel = ""

    // Show only the smallest relevant line or line range
    if (check.line_start !== null) {
        if (
            check.line_end === null ||
            check.line_start === check.line_end
        ) {
            lineLabel = `Line ${check.line_start}`
        } else {
            lineLabel = `Lines ${check.line_start}-${check.line_end}`
        }
    }

    const location = [lineLabel, check.code_section]
        .filter(Boolean)
        .join(" · ")

    return (
        <article className={`check-item check-item--${tone}`}>
            <div className="check-head">
                <span className="check-state">{statusLabel}</span>
                <strong>{check.title}</strong>

                {/* Hide the unnecessary "none" severity used by passing checks */}
                {check.severity !== "none" && (
                    <span className="check-severity">
                        {check.severity}
                    </span>
                )}
            </div>

            <div className="check-body">
                <p className="check-location">
                    <b>Where</b>
                    <span>{location}</span>
                </p>

                {check.code_excerpt && (
                    <pre className="check-code" data-language={check.language}>
                        <code>{check.code_excerpt}</code>
                    </pre>
                )}

                <p>
                    <b>What this means</b>
                    <span>{check.explanation}</span>
                </p>

                {/* Do not display an empty "None needed" action */}
                {check.action && (
                    <p className="check-action">
                        <b>Recommended action</b>
                        <span>{check.action}</span>
                    </p>
                )}
            </div>
        </article>
    )
}