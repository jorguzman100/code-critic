export const Overall = ({ normalizedInput, aiAnalysisResponse, config, score }) => {

    return (
        <article className={`overall-card overall-card--${score.tone}`}>
            <span className="overall-score">
                <strong>{score.applicable === 0 ? '-' : score.percentage}</strong>
                <small>{score.applicable === 0
                    ? 'Needs review' : `${score.passed} / ${score.applicable}`
                }</small>
            </span>
            <div className="overall-copy">
                <div className="report-title-row">
                    <div>
                        <strong>{config.report_title}</strong>
                        <p>{aiAnalysisResponse.summary}</p>
                    </div>
                </div>
                <div className="report-group">
                    <small className="report-group-label">
                        Parameters
                    </small>
                    <div className="report-meta">
                        {config.parameters.map(field => {
                            const selectedValue = normalizedInput.parameters[field.name]
                            if (!selectedValue) return null

                            return (
                                <span key={field.name}>
                                    {field.label}: {selectedValue}
                                </span>
                            )
                        })}
                    </div>
                </div>
                <div className="report-group">
                    <small className="report-group-label">
                        Useful references
                    </small>
                    <div className="report-references">
                        {config.sources.map((source, index) => (
                            <a
                                key={source.url}
                                className={index === 0 ? "reference-primary" : undefined}
                                href={source.url}
                                target="_blank"
                                rel="noreferrer"
                            >
                                {source.label}
                            </a>

                        ))}
                    </div>
                </div>
            </div>
        </article>
    )
}