import { useRef } from "react"
import {
    ANALYSIS_CONFIG,
    type AnalysisCheck,
    type ApiErrorDetails,
    type NormalizedAnalysisInput,
    type ProcessedAnalysis,
    type ReportData,
    type ReportScore
} from "../../types"
import { exportReport } from "./exportReport"
import { Metrics } from "./Metrics"
import { Overall } from "./Overall"


const LONG_EXCERPT_LINES = 30

const calculateScore = (checks: AnalysisCheck[]): ReportScore => {
    // Other relevant findings are informative only
    const fixedChecks = checks.filter(
        check => !check.is_other_relevant
    )

    // Review and N/A audits do not affect the score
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

    // Use familiar score ranges for report colors
    let tone: ReportScore["tone"] = "bad"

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


type ReportProps = {
    normalizedInput: NormalizedAnalysisInput | undefined
    aiAnalysisResponse: ProcessedAnalysis | null | undefined
    postProcessingIssue: ApiErrorDetails | null
}

export const Report = ({
    normalizedInput,
    aiAnalysisResponse,
    postProcessingIssue
}: ReportProps) => {
    // Keep the rendered report available for HTML export
    const reportRef = useRef<HTMLElement | null>(null)

    if (!normalizedInput || !aiAnalysisResponse) return null

    const config = ANALYSIS_CONFIG[aiAnalysisResponse.analysis_type]
    if (!config) return null

    // Use AI line ranges to prepare report and export code excerpts
    const sourceLines = normalizedInput.code.content
        .replace(/\r\n/g, "\n")
        .split("\n")

    const metrics = config.metrics.map(metric => {
        const checks =
            aiAnalysisResponse.metrics?.[metric.name] ?? []

        const formattedChecks = checks.map(check => {
            let codeExcerpt = ""
            let excerptLineCount = 0

            if (check.line_start !== null) {
                const lastLine = check.line_end !== null
                    ? check.line_end
                    : check.line_start

                codeExcerpt = sourceLines
                    .slice(check.line_start - 1, lastLine)
                    .join("\n")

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

    // Prepare data shared by the text, Markdown, and HTML exports
    const parameters: ReportData["parameters"] = []
    config.parameters.forEach(field => {
        const value = normalizedInput.parameters[field.name]

        if (value) parameters.push({ label: field.label, value })
    })

    const reportData: ReportData = {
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
            {postProcessingIssue && (
                <div className="analysis-warning" role="status">
                    <strong>{postProcessingIssue.message}</strong>
                    <span>
                        <strong>What to do:</strong> {postProcessingIssue.action}
                    </span>
                    <small>Status code: {postProcessingIssue.code}</small>
                </div>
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
