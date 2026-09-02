import type {
    AnalysisConfig,
    NormalizedAnalysisInput,
    ProcessedAnalysis,
    ReportScore
} from "../../types"

type OverallProps = {
    normalizedInput: NormalizedAnalysisInput
    aiAnalysisResponse: ProcessedAnalysis
    config: AnalysisConfig
    score: ReportScore
}

export const Overall = ({
    normalizedInput,
    aiAnalysisResponse,
    config,
    score
}: OverallProps) => {
    return (
        <article
            className={
                `overall-card overall-card--${score.tone}`
            }
        >
            <div className="overall-heading">
                <span className="overall-score">
                    <strong>
                        {score.scored === 0
                            ? "—"
                            : `${score.percentage}%`
                        }
                    </strong>
                    <small>Score</small>
                </span>

                <div className="overall-title">
                    <strong>{config.report_title}</strong>
                    <p>{aiAnalysisResponse.summary}</p>
                </div>
            </div>

            <div className="overall-information">
                <section className="overall-section overall-section--wide">
                    <small className="report-group-label">
                        Code overview
                    </small>

                    <p>{aiAnalysisResponse.code_purpose}</p>

                    <div className="report-meta">
                        <span>
                            File/source: {
                                normalizedInput.code.file_name ||
                                "Pasted code"
                            }
                        </span>
                        <span>
                            Language: {
                                normalizedInput.code.language
                            }
                        </span>
                        <span>
                            Lines: {
                                normalizedInput.code.line_count
                            }
                        </span>
                    </div>
                </section>

                <section className="overall-section">
                    <small className="report-group-label">
                        Audit results
                    </small>

                    <div className="report-meta">
                        <span>{score.passed} passed</span>
                        <span>{score.failed} failed</span>

                        {score.manual > 0 && (
                            <span>
                                {score.manual} to review
                            </span>
                        )}

                        {score.notApplicable > 0 && (
                            <span>
                                {score.notApplicable} N/A
                            </span>
                        )}

                        <span>
                            {score.scored} of {score.total} scored
                        </span>
                    </div>
                </section>

                <section className="overall-section">
                    <small className="report-group-label">
                        Selected analysis parameters
                    </small>

                    <div className="report-meta">
                        {config.parameters.map(field => {
                            const value =
                                normalizedInput.parameters[
                                field.name
                                ]

                            if (!value) return null

                            return (
                                <span key={field.name}>
                                    {field.label}: {value}
                                </span>
                            )
                        })}
                    </div>
                </section>

                <section className="overall-section overall-section--wide">
                    <small className="report-group-label">
                        Useful references
                    </small>

                    <div className="report-references">
                        {config.sources.map(
                            (source, index) => (
                                <a
                                    key={source.url}
                                    className={
                                        index === 0
                                            ? "reference-primary"
                                            : undefined
                                    }
                                    href={source.url}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {source.label}
                                </a>
                            )
                        )}
                    </div>
                </section>
            </div>
        </article>
    )
}
