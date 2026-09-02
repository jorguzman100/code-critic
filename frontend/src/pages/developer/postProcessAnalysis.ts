import { ANALYSIS_CONFIG, getAllowedStatuses } from "../../types"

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

const RESPONSE_TIME_TARGET_MS = 60_000

const STATUS_LABELS = {
    pass: "Pass",
    needs_work: "Fail",
    confirmed_issue: "Confirmed issue",
    review: "Review",
    not_applicable: "N/A"
}

const INCOMPLETE_ANALYSIS_ISSUE = {
    code: "AI_RESPONSE_INCOMPLETE",
    message: "The AI response did not pass report validation.",
    action: "Review the validation results and re-run the same analysis."
}

const ANALYSIS_REVIEW_ISSUE = {
    code: "AI_RESPONSE_REVIEW",
    message: "Some AI findings need review.",
    action: "Check the validation warnings or re-run the same analysis."
}

const getStatusLabel = status => {
    return STATUS_LABELS[status] ?? String(status ?? "Missing")
}

// Parse, validate, clean and prepare AI response for the report

export const postProcessAnalysis = (
    responseText,
    analysisType,
    ai
) => {
    const config = ANALYSIS_CONFIG[analysisType]

    // The same configured expectations drive the prompt, validation and dashboard
    const allowedStatuses = getAllowedStatuses(analysisType)
    const expectedMetricCount = config.metrics.length
    const expectedCheckCount = config.metrics.reduce(
        (total, metric) => total + metric.checks.length,
        0
    )
    const expectedMetricLabels = config.metrics
        .map(metric => metric.label)
        .join(", ")

    const responseTime = `${(ai.responseTimeMs / 1000).toFixed(1)} s`
    const responseTimeTargetMet =
        ai.responseTimeMs < RESPONSE_TIME_TARGET_MS

    const aiCard = {
        title: "AI response time",
        value: responseTime,
        description:
            "Project target: under 60 seconds\n" +
            `Result: target ${responseTimeTargetMet ? "met" : "exceeded"}\n` +
            `${ai.provider} · ${ai.model}`,
        tone: responseTimeTargetMet ? "good" : "warn"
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
                    value: `0 of ${expectedCheckCount} checks`,
                    description:
                        `Expected: ${expectedCheckCount} checks in ` +
                        `${expectedMetricCount} metric sections\n` +
                        "Received: unreadable AI response",
                    tone: "bad"
                },
                {
                    title: "Report validation",
                    value: "Not checked",
                    description:
                        "Expected: complete fields, allowed statuses, valid code " +
                        "locations and recommendations\n" +
                        "Received: could not be checked",
                    tone: "bad"
                },
                {
                    title: "Content sanitization and cleanup",
                    value: "Not checked",
                    description:
                        "Expected: no AI introductions or whitespace artifacts\n" +
                        "Received: could not be checked",
                    tone: "warn"
                },
                {
                    title: "Report formatting",
                    value: `0 of ${expectedMetricCount} sections`,
                    description:
                        `Expected: ${expectedMetricLabels}\n` +
                        "Received: no sections could be prepared",
                    tone: "warn"
                },
                {
                    title: "Export preparation",
                    value: "0 of 3 formats",
                    description:
                        "Expected: Text, Markdown and HTML\n" +
                        "Received: no formats could be prepared",
                    tone: "warn"
                }
            ]
        }
    }

    const validationIssues = []
    const validationWarnings = []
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
            validationIssues.push(
                `${metric.label} returned 0 checks; ` +
                `expected ${metric.checks.length}`
            )
            return
        }

        if (checks.length !== metric.checks.length) {
            validationIssues.push(
                `${metric.label} returned ${checks.length} checks; ` +
                `expected ${metric.checks.length}`
            )
        }

        config.metrics
            .find(configMetric => configMetric.name === metric.name)
            ?.checks.forEach((audit, index) => {
                const returnedCheck = checks[index]

                if (
                    returnedCheck?.audit_id !== audit.id
                ) {
                    validationIssues.push(
                        `${metric.label} check ${index + 1} returned ` +
                        `"${returnedCheck?.title ?? returnedCheck?.audit_id ?? "nothing"}"; ` +
                        `expected "${audit.title}"`
                    )
                }
            })

        checks.forEach((check, index) => {
            const expectedAudit = metric.checks[index]
            const checkLabel = expectedAudit
                ? `${metric.label} / ${expectedAudit.title}`
                : `${metric.label} / extra check ${index + 1}`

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

            // Compare the received status with the selected analysis configuration
            if (!allowedStatuses.includes(check.status)) {
                validationIssues.push(
                    `${checkLabel} returned ${getStatusLabel(check.status)}; ` +
                    `expected ${allowedStatuses.map(getStatusLabel).join(", ")}`
                )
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
                validationWarnings.push(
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
                    String(check.code_section ?? "").trim().toLowerCase(),
                    check.line_start,
                    lastLine
                ].join("|")

                if (usedEvidenceRanges.has(evidenceKey)) {
                    validationWarnings.push(
                        `${checkLabel} uses the same code location as another finding`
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

                    // Unsupported AI statuses become Review and cannot affect the score
                    status: allowedStatuses.includes(returnedCheck.status)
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

    const cleanupCount = cleanedTextCount

    const receivedMetricCount = config.metrics.filter(
        metric => Array.isArray(parsedMetrics?.[metric.name])
    ).length

    const receivedCheckCount = config.metrics.reduce(
        (total, metric) => {
            const checks = parsedMetrics?.[metric.name]

            return total + (Array.isArray(checks) ? checks.length : 0)
        },
        0
    )

    const parsingComplete =
        receivedMetricCount === expectedMetricCount &&
        receivedCheckCount === expectedCheckCount

    const rerunRecommended =
        validationIssues.length > 0 || validationWarnings.length > 0

    const validationMessages = [
        ...validationIssues,
        ...validationWarnings
    ]
        .map(message => `• ${message}`)
        .join("\n")

    const validationValue = [
        validationIssues.length > 0
            ? `${validationIssues.length} ${validationIssues.length === 1 ? "problem" : "problems"}`
            : null,
        validationWarnings.length > 0
            ? `${validationWarnings.length} ${validationWarnings.length === 1 ? "warning" : "warnings"}`
            : null
    ]
        .filter(Boolean)
        .join(" · ") || "Passed"

    const repeatedLocationCount = validationWarnings.filter(
        message => message.includes("same code location")
    ).length

    const duplicateCheckCount = validationWarnings.filter(
        message => message.includes("duplicates another check")
    ).length

    const receivedValidation = [
        validationIssues.length > 0
            ? `${validationIssues.length} required report ${validationIssues.length === 1 ? "problem" : "problems"}`
            : null,
        repeatedLocationCount > 0
            ? `${repeatedLocationCount} ${repeatedLocationCount === 1 ? "finding reuses" : "findings reuse"} a code location`
            : null,
        duplicateCheckCount > 0
            ? `${duplicateCheckCount} ${duplicateCheckCount === 1 ? "finding duplicates" : "findings duplicate"} another check`
            : null
    ]
        .filter(Boolean)
        .join("; ") || "all report checks passed"

    return {
        rawAnalysis: parsedAnalysis,
        analysis,
        rerunRecommended,
        reliabilityIssue: validationIssues.length > 0
            ? INCOMPLETE_ANALYSIS_ISSUE
            : validationWarnings.length > 0
                ? ANALYSIS_REVIEW_ISSUE
                : null,
        dashboard: [
            aiCard,
            {
                title: "Analysis parsing",
                value: `${receivedCheckCount} of ${expectedCheckCount} checks`,
                description:
                    `Expected: ${expectedCheckCount} checks in ` +
                    `${expectedMetricCount} metric sections\n` +
                    `Received: ${receivedCheckCount} checks in ` +
                    `${receivedMetricCount} metric sections`,
                tone: parsingComplete ? "good" : "bad"
            },
            {
                title: "Report validation",
                value: validationValue,
                description: rerunRecommended
                    ? "Expected: complete fields, allowed statuses, valid code " +
                    "locations and recommendations\n" +
                    `Received: ${receivedValidation}`
                    : "Expected: complete fields, allowed statuses, valid code " +
                    "locations and recommendations\n" +
                    "Received: all report checks passed",
                details: rerunRecommended ? validationMessages : null,
                tone: validationIssues.length > 0
                    ? "bad"
                    : validationWarnings.length > 0
                        ? "warn"
                        : "good"
            },
            {
                title: "Content sanitization and cleanup",
                value: cleanupCount === 0
                    ? "No cleanup needed"
                    : `${cleanupCount} ${cleanupCount === 1 ? "fix" : "fixes"} applied`,
                description: cleanupCount === 0
                    ? "Expected: no AI introductions or whitespace artifacts\n" +
                    "Received: none found"
                    : "Expected: no AI introductions or whitespace artifacts\n" +
                    `Received: ${cleanupCount} ${cleanupCount === 1 ? "text value was" : "text values were"} cleaned`,
                tone: "good"
            },
            {
                title: "Report formatting",
                value: `${expectedMetricCount} of ${expectedMetricCount} sections`,
                description:
                    `Expected: ${expectedMetricLabels}\n` +
                    `Received: all sections prepared in the required order`,
                tone: "good"
            },
            {
                title: "Export preparation",
                value: "3 of 3 formats",
                description: rerunRecommended
                    ? "Expected: Text, Markdown and HTML\n" +
                    "Received: all three formats are ready; review the warnings before export"
                    : "Expected: Text, Markdown and HTML\n" +
                    "Received: all three formats are ready",
                tone: rerunRecommended ? "warn" : "good"
            }
        ]
    }
}
