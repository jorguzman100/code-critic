import { ANALYSIS_CONFIG } from "../../types"

const VALID_STATUSES = [
    "pass",
    "needs_work",
    "confirmed_issue",
    "review",
    "not_applicable"
]

const VALID_SEVERITIES = [
    "none",
    "low",
    "medium",
    "high",
    "critical"
]

const REQUIRED_TEXT_FIELDS = [
    "title",
    "status",
    "severity",
    "code_section",
    "explanation"
]

const ACTION_STATUSES = [
    "needs_work",
    "confirmed_issue",
    "review",
]

const INCOMPLETE_ANALYSIS_ISSUE = {
    code: "AI_RESPONSE_INCOMPLETE",
    message: "The analysis response is incomplete.",
    action: "Review the validation details and re-run the same analysis."
}

// Parse, validate, clean and prepare AI response for the report

export const postProcessAnalysis = (
    responseText,
    analysisType,
    ai
) => {
    const config = ANALYSIS_CONFIG[analysisType]

    const responseTime = `${(ai.responseTimeMs / 1000).toFixed(1)} s`

    const aiCard = {
        title: "AI",
        value: responseTime,
        description: `${ai.provider} · ${ai.model}`,
        tone: "good"
    }

    let parsedAnalysis

    // Invalid JSON cannot continue through the remaining processing stages
    try {
        parsedAnalysis = JSON.parse(responseText)
    } catch {
        return {
            rawAnalysis: responseText,
            analysis: null,
            rerunRecommended: true,
            reliabilityIssue: INCOMPLETE_ANALYSIS_ISSUE,
            dashboard: [
                aiCard,
                {
                    title: "Analysis parsing",
                    value: "Failed",
                    description: "The AI response is not valid JSON",
                    tone: "bad"
                },
                {
                    title: "Report validation",
                    value: "Re-run",
                    description: "The report cannot be validated until parsing succeeds",
                    tone: "bad"
                },
                {
                    title: "Content sanitization and cleanup",
                    value: "Skipped",
                    description: "Cleanup requires a parsed analysis response",
                    tone: "warn"
                },
                {
                    title: "Analysis-specific formatting",
                    value: "Skipped",
                    description: "Metric sections could not be prepared",
                    tone: "warn"
                },
                {
                    title: "Export preparation",
                    value: "Not ready",
                    description: "A valid report is required before export",
                    tone: "warn"
                }
            ]
        }
    }

    const validationIssues = []
    // Track duplicated findings
    const seenChecks = new Set()

    // Actionable evidence range should not be reused as another finding
    const usedEvidenceRanges = new Set()
    const parsedMetrics = parsedAnalysis?.metrics

    // Validate the top-level report fields
    if (parsedAnalysis?.analysis_type !== analysisType) {
        validationIssues.push("Analysis type does not match the request")
    }

    if (
        typeof parsedAnalysis?.summary !== "string" ||
        !parsedAnalysis.summary.trim()
    ) {
        validationIssues.push("Summary is missing")
    }

    if (
        typeof parsedAnalysis?.code_purpose !== "string" ||
        !parsedAnalysis.code_purpose.trim()
    ) {
        validationIssues.push("Code purpose is missing")
    }

    if (
        !parsedMetrics ||
        typeof parsedMetrics !== "object" ||
        Array.isArray(parsedMetrics)
    ) {
        validationIssues.push("Metrics object is missing")
    }

    // Validate every metric required by the selected analysis type
    config.metrics.forEach(metric => {
        const checks = parsedMetrics?.[metric.name]

        if (!Array.isArray(checks) || checks.length === 0) {
            validationIssues.push(`${metric.label} is missing`)
            return
        }

        config.metrics
            .find(configMetric => configMetric.name === metric.name)
            ?.checks.forEach((audit, index) => {
                const returnedCheck = checks[index]

                if (
                    returnedCheck?.audit_id !== audit.id
                ) {
                    validationIssues.push(
                        `${metric.label} must return ${audit.title} at position ${index + 1}`
                    )
                }
            })

        checks.forEach((check, index) => {
            const checkLabel = `${metric.label} check ${index + 1}`

            if (!check || typeof check !== "object") {
                validationIssues.push(`${checkLabel} is invalid`)
                return
            }

            REQUIRED_TEXT_FIELDS.forEach(field => {
                if (
                    typeof check[field] !== "string" ||
                    !check[field].trim()
                ) {
                    validationIssues.push(
                        `${checkLabel} is missing ${field.replaceAll("_", " ")}`
                    )
                }
            })

            // Keep security and non-security statuses consistent with the prompt contract
            if (
                analysisType === "security" &&
                check.status === "needs_work"
            ) {
                validationIssues.push(
                    `${checkLabel} must use confirmed_issue, review, pass, or not_applicable`
                )
            }

            if (
                analysisType !== "security" &&
                check.status === "confirmed_issue"
            ) {
                validationIssues.push(
                    `${checkLabel} uses a security-only status`
                )
            }

            if (!VALID_STATUSES.includes(check.status)) {
                validationIssues.push(`${checkLabel} has an invalid status`)
            }

            if (!VALID_SEVERITIES.includes(check.severity)) {
                validationIssues.push(`${checkLabel} has an invalid severity`)
            }

            if (
                check.line_start !== null &&
                !Number.isInteger(check.line_start)
            ) {
                validationIssues.push(`${checkLabel} has an invalid start line`)
            }

            if (
                check.line_end !== null &&
                !Number.isInteger(check.line_end)
            ) {
                validationIssues.push(`${checkLabel} has an invalid end line`)
            }

            if (
                Number.isInteger(check.line_start) &&
                Number.isInteger(check.line_end) &&
                check.line_end < check.line_start
            ) {
                validationIssues.push(`${checkLabel} has a reversed line range`)
            }

            const lineStartIsValid = Number.isInteger(check.line_start)
            const lineEndIsValid = Number.isInteger(check.line_end)

            // Use the complete evidence range when checking duplicated findings
            const lastLine = lineEndIsValid
                ? check.line_end
                : check.line_start

            if (
                lineStartIsValid &&
                (
                    check.line_start < 1 ||
                    check.line_start > ai.lineCount
                )
            ) {
                validationIssues.push(
                    `${checkLabel} start line is outside the submitted code`
                )
            }

            if (
                lineEndIsValid &&
                (
                    check.line_end < 1 ||
                    check.line_end > ai.lineCount
                )
            ) {
                validationIssues.push(
                    `${checkLabel} end line is outside the submitted code`
                )
            }

            if (check.line_start === null && lineEndIsValid) {
                validationIssues.push(
                    `${checkLabel} has an end line without a start line`
                )
            }


            // Catch findings that repeat the exact same information
            const duplicateKey = [
                check.title,
                check.code_section,
                check.line_start,
                check.line_end,
                check.explanation,
                check.action
            ]
                .map(value => String(value ?? "").trim().toLowerCase())
                .join("|")

            if (seenChecks.has(duplicateKey)) {
                validationIssues.push(
                    `${checkLabel} duplicates another check`
                )
            } else {
                seenChecks.add(duplicateKey)
            }

            if (
                ACTION_STATUSES.includes(check.status) &&
                lineStartIsValid &&
                Number.isInteger(lastLine)
            ) {
                const evidenceKey = [
                    check.code_section.trim().toLowerCase(),
                    check.line_start,
                    lastLine
                ].join("|")

                if (usedEvidenceRanges.has(evidenceKey)) {
                    validationIssues.push(
                        `${checkLabel} repeats an evidence range used by another finding`
                    )
                } else {
                    usedEvidenceRanges.add(evidenceKey)
                }
            }

            if (
                check.action !== null &&
                (
                    typeof check.action !== "string" ||
                    !check.action.trim()
                )
            ) {
                validationIssues.push(`${checkLabel} has an invalid action`)
            }

            if (
                ACTION_STATUSES.includes(check.status) &&
                (
                    typeof check.action !== "string" ||
                    !check.action.trim()
                )
            ) {
                validationIssues.push(
                    `${checkLabel} is missing a recommendation`
                )
            }

            if (
                ["pass", "not_applicable"].includes(check.status) &&
                (
                    check.severity !== "none" ||
                    check.action !== null
                )
            ) {
                validationIssues.push(
                    `${checkLabel} has inconsistent pass data`
                )
            }
        })
    })

    let cleanedTextCount = 0

    // Remove common AI introductions and harmless whitespace artifacts
    const cleanText = value => {
        const original = typeof value === "string" ? value : ""

        const cleaned = original
            .replace(/^as an ai code reviewer,?\s*/i, "")
            .replace(/^as an ai assistant,?\s*/i, "")
            .replace(/\r\n/g, "\n")
            .replace(/[ \t]+$/gm, "")
            .replace(/\n{3,}/g, "\n\n")
            .trim()

        if (cleaned !== original) {
            cleanedTextCount += 1
        }

        return cleaned
    }


    const metrics = {}

    // Keep metric sections and fixed audits in application-defined order
    config.metrics.forEach(metric => {
        const returnedChecks =
            Array.isArray(parsedMetrics?.[metric.name])
                ? parsedMetrics[metric.name]
                : []

        metrics[metric.name] = metric.checks.map(
            (audit, index) => {
                const returnedCheck =
                    returnedChecks[index] ?? {}

                return {
                    // These values belong to the application, not the AI
                    audit_id: audit.id,
                    title: audit.title,
                    weight: audit.weight,
                    is_other_relevant: false,

                    status: VALID_STATUSES.includes(
                        returnedCheck.status
                    )
                        ? returnedCheck.status
                        : "review",

                    severity: VALID_SEVERITIES.includes(
                        returnedCheck.severity
                    )
                        ? returnedCheck.severity
                        : "none",

                    code_section: cleanText(
                        returnedCheck.code_section
                    ),

                    line_start: Number.isInteger(
                        returnedCheck.line_start
                    )
                        ? returnedCheck.line_start
                        : null,

                    line_end: Number.isInteger(
                        returnedCheck.line_end
                    )
                        ? returnedCheck.line_end
                        : null,

                    explanation: cleanText(
                        returnedCheck.explanation
                    ),

                    action: returnedCheck.action === null
                        ? null
                        : cleanText(
                            returnedCheck.action
                        ) || null
                }
            }
        )
    })

    const analysis = {
        analysis_type: analysisType,
        summary: cleanText(parsedAnalysis.summary),
        code_purpose: cleanText(parsedAnalysis.code_purpose),
        metrics
    }

    const allChecks = config.metrics.flatMap(
        metric => metrics[metric.name]
    )

    const severityCount = allChecks.filter(
        check => check.severity !== "none"
    ).length

    const recommendationCount = allChecks.filter(
        check => check.action
    ).length

    const cleanupCount = cleanedTextCount

    const rerunRecommended = validationIssues.length > 0
    const firstValidationIssue = validationIssues[0]
    const remainingIssueCount = validationIssues.length - 1

    return {
        rawAnalysis: parsedAnalysis,
        analysis,
        rerunRecommended,
        reliabilityIssue: rerunRecommended
            ? INCOMPLETE_ANALYSIS_ISSUE
            : null,
        dashboard: [
            aiCard,
            {
                title: "Analysis parsing",
                value: `${allChecks.length} checks`,
                description:
                    `${config.metrics.length} metric sections, ` +
                    `${severityCount} severity ratings and ` +
                    `${recommendationCount} recommendations parsed`,
                tone: "good"
            },
            {
                title: "Report validation",
                value: rerunRecommended ? "Issues detected" : "Schema complete",
                description: rerunRecommended
                    ? `${firstValidationIssue}` +
                    `${remainingIssueCount > 0
                        ? ` (+${remainingIssueCount} more)`
                        : ""}`
                    : "All required fields and evidence rules passed",
                tone: rerunRecommended ? "bad" : "good"
            },
            {
                title: "Content sanitization and cleanup",
                value: cleanupCount === 0
                    ? "Clean"
                    : `${cleanupCount} fixes`,
                description: cleanupCount === 0
                    ? "No AI introductions or whitespace artifacts found"
                    : "AI introductions and whitespace artifacts were cleaned from the report",
                tone: "good"
            },
            {
                title: "Analysis-specific formatting",
                value: `${config.metrics.length} sections`,
                description:
                    `${config.report_title} metric sections were ordered for the report`,
                tone: rerunRecommended ? "warn" : "good"
            },
            {
                title: "Export preparation",
                value: rerunRecommended ? "Ready with warnings" : "3 formats",
                description: rerunRecommended
                    ? "Report and exports are available, but review validation issues before exporting"
                    : "Text, Markdown and HTML formatters are ready",
                tone: rerunRecommended ? "warn" : "good"
            }
        ]
    }
}
