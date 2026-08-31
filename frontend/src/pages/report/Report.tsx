import { useRef } from "react"
import { ANALYSIS_CONFIG } from "../../types"
import { exportReport } from "./exportReport"
import { Metrics } from "./Metrics"
import { Overall } from "./Overall"


const LONG_EXCERPT_LINES = 30

const calculateScore = checks => {
    // Other relevant findings are informative only.
    const fixedChecks = checks.filter(
        check => !check.is_other_relevant
    )

    // Manual and N/A audits do not affect the score.
    const scoredChecks = fixedChecks.filter(
        check =>
            check.status === "pass" ||
            check.status === "needs_work" ||
            check.status === "confirmed_issue"
    )

    const availablePoints = scoredChecks.reduce(
        (total, check) =>
            total + check.weight,
        0
    )

    const earnedPoints = scoredChecks.reduce(
        (total, check) =>
            total +
            (
                check.status === "pass"
                    ? check.weight
                    : 0
            ),
        0
    )

    const percentage = availablePoints === 0
        ? 0
        : Math.round(
            (earnedPoints / availablePoints) * 100
        )

    const passed = fixedChecks.filter(
        check => check.status === "pass"
    ).length

    const failed = fixedChecks.filter(
        check =>
            check.status === "needs_work" ||
            check.status === "confirmed_issue"
    ).length

    const manual = fixedChecks.filter(
        check => check.status === "review"
    ).length

    const notApplicable = fixedChecks.filter(
        check =>
            check.status === "not_applicable"
    ).length

    // Lighthouse-style score colors.
    let tone = "bad"

    if (percentage >= 50) {
        tone = "warn"
    }

    if (percentage >= 90) {
        tone = "good"
    }

    if (availablePoints === 0) {
        tone = "neutral"
    }

    return {
        percentage,
        tone,
        passed,
        failed,
        manual,
        notApplicable,
        scored: scoredChecks.length,
        total: fixedChecks.length
    }
}


export const Report = ({ normalizedInput, aiAnalysisResponse, hasPostProcessingIssues }) => {
    // A ref of the Report se we can use it by the HTML export
    const reportRef = useRef(null)

    if (!normalizedInput || !aiAnalysisResponse) return null

    const config = ANALYSIS_CONFIG[aiAnalysisResponse.analysis_type]
    if (!config) return null

    // AI line ranges to prepare small report and export code excerpts
    const sourceLines = normalizedInput.code.content
        .replace(/\r\n/g, "\n")
        .split("\n")

    const metrics = config.metrics.map(metric => {
        const checks =
            aiAnalysisResponse.metrics?.[metric.name] ?? []

        const formattedChecks = checks.map(check => {
            let codeExcerpt = ""
            let excerptLineCount = 0

            if (Number.isInteger(check.line_start)) {
                const lastLine = Number.isInteger(check.line_end)
                    ? check.line_end
                    : check.line_start

                // Array slice uses a zero-based start and exclusive end
                codeExcerpt = sourceLines
                    .slice(check.line_start - 1, lastLine)
                    .join("\n")

                // Count the displayed source lines without changing the evidence
                excerptLineCount = codeExcerpt
                    ? codeExcerpt.split("\n").length
                    : 0
            }

            return {
                ...check,
                language: normalizedInput.code.language,
                code_excerpt: codeExcerpt,
                excerpt_line_count: excerptLineCount,
                is_long_excerpt: excerptLineCount > LONG_EXCERPT_LINES
            }
        })

        return {
            ...metric,
            checks: formattedChecks,
            score: calculateScore(formattedChecks)
        }
    })

    const allChecks = metrics.flatMap(metric => metric.checks)
    const overallScore = calculateScore(allChecks)

    // The exports
    const parameters = []
    config.parameters.forEach(field => {
        const value = normalizedInput.parameters[field.name]

        if (value) parameters.push({ label: field.label, value })
    })

    const reportData = {
        analysisType: aiAnalysisResponse.analysis_type,
        title: config.report_title,
        summary: aiAnalysisResponse.summary,
        codePurpose: aiAnalysisResponse.code_purpose,
        codeMetadata: {
            fileName: normalizedInput.code.file_name || 'Pasted code',
            language: normalizedInput.code.language,
            lineCount: normalizedInput.code.line_count
        },
        score: overallScore,
        parameters,
        references: config.sources,
        metrics
    }

    return (
        <section ref={reportRef} className="selected-report report-shell">
            {hasPostProcessingIssues && (
                <p className="analysis-warning" role="status">
                    Post-processing issues were detected. Review the findings
                    and evidence ranges carefully before using this report.
                </p>
            )}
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
                    <button
                        className="button"
                        type="button"
                        title="Download as a plain text file"
                        onClick={() => exportReport('text', reportData)}
                    >
                        Text
                    </button>
                    <button
                        className="button"
                        type="button"
                        title="Download as a Markdown file"
                        onClick={() => exportReport('markdown', reportData)}
                    >
                        Markdown
                    </button>
                    <button
                        className="button"
                        type="button"
                        title="Download as an interactive HTML file"
                        onClick={() => exportReport('html', reportData, reportRef.current)}
                    >
                        HTML
                    </button>
                </div>
            </div>
        </section>
    )
}