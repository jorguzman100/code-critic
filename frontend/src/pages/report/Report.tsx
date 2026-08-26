import { ANALYSIS_CONFIG } from "../../types"
import { Metrics } from "./Metrics"
import { Overall } from "./Overall"

const calculateScore = (checks) => {
    const scoreableChecks = checks.filter((check) =>
        check.status === "pass" ||
        check.status === "needs_work" ||
        check.status === "confirmed_issue"
    )

    const passed = scoreableChecks.filter(
        (check) => check.status === "pass"
    ).length

    const applicable = scoreableChecks.length

    const percentage = applicable === 0
        ? 0
        : Math.round((passed / applicable) * 100)

    let tone = "bad"

    if (percentage >= 60) {
        tone = "warn"
    }

    if (percentage === 100) {
        tone = "good"
    }

    if (applicable === 0) {
        tone = "warn"
    }

    return {
        passed,
        applicable,
        percentage,
        tone
    }
}


export const Report = ({ normalizedInput, aiAnalysisResponse }) => {
    if (!normalizedInput || !aiAnalysisResponse) return null

    const config = ANALYSIS_CONFIG[aiAnalysisResponse.analysis_type]
    if (!config) return null

    const metrics = config.metrics.map(metric => {
        const checks = aiAnalysisResponse.metrics?.[metric.name] ?? []
        return {
            ...metric,
            checks,
            score: calculateScore(checks)
        }
    })

    const allChecks = metrics.flatMap(metric => metric.checks)
    const overallScore = calculateScore(allChecks)

    return (
        <section className="selected-report report-shell">
            <Overall
                normalizedInput={normalizedInput}
                aiAnalysisResponse={aiAnalysisResponse}
                config={config}
                score={overallScore}
            />

            <Metrics metrics={metrics} />
            
            <div className="report-footer">
                <strong>Export selected report</strong>
                <div className="export-actions" aria-label="Export formats">
                    <button className="button" type="button">Text</button>
                    <button className="button" type="button">Markdown</button>
                    <button className="button" type="button">HTML</button>
                </div>
            </div>
        </section>
    )
}