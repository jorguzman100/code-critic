import appStyles from "../../App.css?raw"
import type {
    AnalysisSeverity,
    AnalysisStatus,
    AnalysisTypeName,
    FormattedAnalysisCheck,
    ReportData,
    ReportScore
} from "../../types"

// Turn internal status names into report labels
const STATUS_LABELS: Partial<Record<AnalysisStatus | AnalysisSeverity, string>> = {
    pass: "Pass",
    needs_work: "Fail",
    confirmed_issue: "Confirmed issue",
    review: "Review",
    not_applicable: "N/A"
}

const formatStatus = (status: AnalysisStatus | AnalysisSeverity): string => {
    return STATUS_LABELS[status] ??
        status
            .replaceAll("_", " ")
            .replace(/\b\w/g, (letter: string) => letter.toUpperCase())
}

// Review and N/A audits are reported but excluded from the score
const formatScore = (score: ReportScore): string => {
    const details: string[] = []

    if (score.scored === 0) {
        details.push("No scored audits")
    } else {
        details.push(
            `${score.passed} of ${score.scored} scored audits passed (${score.percentage}%)`
        )
    }

    details.push(`${score.failed} failed`)
    details.push(`${score.total} audits total`)

    if (score.manual > 0) {
        details.push(`${score.manual} to review`)
    }

    if (score.notApplicable > 0) {
        details.push(`${score.notApplicable} N/A`)
    }

    return details.join("; ")
}

// Show the exact line or smallest relevant line range
const getLineLabel = (check: FormattedAnalysisCheck): string => {
    if (check.line_start === null) {
        return ""
    }

    if (
        check.line_end === null ||
        check.line_start === check.line_end
    ) {
        return `Line ${check.line_start}`
    }

    return `Lines ${check.line_start}-${check.line_end}`
}

// Join the line location and function or code-section name
const getLocation = (check: FormattedAnalysisCheck): string => {
    return [
        getLineLabel(check),
        check.code_section
    ]
        .filter(Boolean)
        .join(" · ")
}

// Escape dynamic report content before adding it to HTML
const escapeHtml = (value: unknown): string => {
    const characters: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }

    return String(value ?? "").replace(
        /[&<>"']/g,
        character => characters[character]
    )
}

// Download generated content with the browser's built-in file APIs
const downloadFile = (
    content: string,
    mimeType: string,
    extension: string,
    analysisType: AnalysisTypeName
) => {
    // Create the downloadable file in browser memory without a backend file
    const blob = new Blob([content], {
        type: `${mimeType};charset=utf-8`
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")

    link.href = url
    link.download =
        `code-critic-${analysisType}-report.${extension}`

    document.body.appendChild(link)
    link.click()
    link.remove()

    // Release the temporary browser URL after the download starts
    setTimeout(() => URL.revokeObjectURL(url), 0)
}


const createTextReport = (report: ReportData): string => {
    const lines = [
        "CODE CRITIC REPORT",
        "",
        report.title,
        `Score: ${formatScore(report.score)}`,
        "",
        "SUMMARY",
        report.summary,
        "",
        "CODE OVERVIEW",
        report.codePurpose,
        `- File/source: ${report.codeMetadata.fileName}`,
        `- Language: ${report.codeMetadata.language}`,
        `- Lines: ${report.codeMetadata.lineCount}`,
        "",
        "SELECTED ANALYSIS PARAMETERS"
    ]

    report.parameters.forEach(parameter => {
        lines.push(`- ${parameter.label}: ${parameter.value}`)
    })

    lines.push("", "USEFUL REFERENCES")

    report.references.forEach(reference => {
        lines.push(`- ${reference.label}: ${reference.url}`)
    })

    lines.push("", "METRICS")

    report.metrics.forEach(metric => {
        lines.push(
            "",
            metric.label.toUpperCase(),
            `Score: ${formatScore(metric.score)}`
        )

        metric.checks.forEach((check, index) => {
            lines.push(
                "",
                `${index + 1}. ${check.title}`,
                `Status: ${formatStatus(check.status)}`
            )

            if (check.severity !== "none") {
                lines.push(`Severity: ${formatStatus(check.severity)}`)
            }

            lines.push(`Where: ${getLocation(check)}`)

            if (check.code_excerpt) {
                // Plain text cannot collapse content, so preserve and explain long evidence
                const excerptLabel = check.is_long_excerpt
                    ? `Full code excerpt (${check.excerpt_line_count} lines; plain text does not support collapsible sections):`
                    : "Code excerpt:"

                lines.push(
                    excerptLabel,
                    check.code_excerpt
                )
            }

            lines.push(
                `What this means: ${check.explanation}`
            )

            if (check.action) {
                lines.push(
                    `Recommended action: ${check.action}`
                )
            }
        })
    })

    return lines.join("\n")
}


const createMarkdownReport = (report: ReportData): string => {
    const lines = [
        "# Code Critic Report",
        "",
        `## ${report.title}`,
        "",
        `**Score:** ${formatScore(report.score)}`,
        "",
        "## Summary",
        "",
        report.summary,
        "",
        "## Code overview",
        "",
        report.codePurpose,
        "",
        `- **File/source:** ${report.codeMetadata.fileName}`,
        `- **Language:** ${report.codeMetadata.language}`,
        `- **Lines:** ${report.codeMetadata.lineCount}`,
        "",
        "## Selected analysis parameters",
        ""
    ]

    report.parameters.forEach(parameter => {
        lines.push(`- **${parameter.label}:** ${parameter.value}`)
    })

    lines.push("", "## Useful references", "")

    report.references.forEach(reference => {
        lines.push(`- [${reference.label}](${reference.url})`)
    })

    lines.push("", "## Metrics")

    report.metrics.forEach(metric => {
        lines.push(
            "",
            `### ${metric.label}`,
            "",
            `**Score:** ${formatScore(metric.score)}`
        )

        metric.checks.forEach(check => {
            lines.push(
                "",
                `#### ${check.title}`,
                "",
                `- **Status:** ${formatStatus(check.status)}`
            )

            if (check.severity !== "none") {
                lines.push(
                    `- **Severity:** ${formatStatus(check.severity)}`
                )
            }

            lines.push(`- **Where:** ${getLocation(check)}`)

            if (check.code_excerpt) {
                const language = check.language
                    .toLowerCase()
                    .replace(/[^a-z0-9+#-]/g, "")

                // Many Markdown viewers, including GitHub, support HTML disclosures
                if (check.is_long_excerpt) {
                    lines.push(
                        "",
                        "<details>",
                        `<summary>Show full excerpt (${check.excerpt_line_count} lines)</summary>`,
                        ""
                    )
                }

                lines.push(
                    "",
                    `\`\`\`${language}`,
                    check.code_excerpt,
                    "```"
                )

                if (check.is_long_excerpt) {
                    lines.push(
                        "",
                        "</details>"
                    )
                }
            }

            lines.push(
                "",
                "**What this means**",
                "",
                check.explanation
            )

            if (check.action) {
                lines.push(
                    "",
                    "**Recommended action**",
                    "",
                    check.action
                )
            }
        })
    })

    return lines.join("\n")
}

// Reuse the report HTML already rendered by React
const createHtmlReport = (
    reportElement: HTMLElement,
    reportTitle: string
): string => {
    const flowElement =
        reportElement.closest(".flow-section") ?? reportElement

    const clonedReport = flowElement.cloneNode(true) as HTMLElement

    // Keep the Report flow expanded when the file opens
    if (clonedReport.tagName === "DETAILS") {
        clonedReport.setAttribute("open", "")
    }

    // Long code excerpts always start collapsed in the exported HTML
    clonedReport
        .querySelectorAll(".check-code-disclosure")
        .forEach(excerpt => excerpt.removeAttribute("open"))

    // Remove controls that are not needed in the downloaded report
    clonedReport.querySelector(".report-footer")?.remove()

    // Preserve whichever application theme the user currently has selected
    const darkThemeSelected =
        document.querySelector<HTMLInputElement>(".theme-input")?.checked

    const themeControl = darkThemeSelected
        ? `
            <input
                class="theme-input"
                type="checkbox"
                checked
                aria-hidden="true"
            >
        `
        : ""

    return `<!doctype html>
<html lang="en">
<head>
    <meta charset="UTF-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    >

    <title>${escapeHtml(reportTitle)} - Code Critic</title>

    <style>
        ${appStyles}
    </style>
</head>

<body>
    ${themeControl}

    <main class="app">
        ${clonedReport.outerHTML}
    </main>
</body>
</html>`
}

// Select the matching formatter and start the browser download
type ReportFormat = "text" | "markdown" | "html"

export const exportReport = (
    format: ReportFormat,
    report: ReportData,
    reportElement: HTMLElement | null = null
): void => {
    if (format === "text") {
        downloadFile(
            createTextReport(report),
            "text/plain",
            "txt",
            report.analysisType
        )
        return
    }

    if (format === "markdown") {
        downloadFile(
            createMarkdownReport(report),
            "text/markdown",
            "md",
            report.analysisType
        )
        return
    }

    if (format === "html") {
        downloadFile(
            createHtmlReport(reportElement as HTMLElement, report.title),
            "text/html",
            "html",
            report.analysisType
        )
        return
    }

    throw new Error(`Unsupported report format: ${format}`)
}
