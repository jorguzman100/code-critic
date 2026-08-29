import hljs from "highlight.js"

// Convert application labels to names understood by Highlight.js
const HIGHLIGHT_LANGUAGE_ALIASES: Record<string, string> = {
    "bash/shell": "bash",
    "c#": "csharp",
    "c++": "cpp",
    "html": "xml",
    "assembly": "x86asm",
    "visual basic (.net)": "vbnet",
    "vba": "vbnet",
    "micropython": "python",
    "f#": "fsharp"
}

// Highlight known languages and use automatic detection as a fallback
const highlightCode = (
    code: string,
    language: string
): string => {
    const languageName = language.toLowerCase()

    const highlightLanguage =
        HIGHLIGHT_LANGUAGE_ALIASES[languageName] ??
        languageName

    if (hljs.getLanguage(highlightLanguage)) {
        return hljs.highlight(code, {
            language: highlightLanguage,
            ignoreIllegals: true
        }).value
    }

    return hljs.highlightAuto(code).value
}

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
        case "unknown":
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

    // Prepare syntax markup only when the check contains code evidence
    const highlightedCode = check.code_excerpt
        ? highlightCode(check.code_excerpt, check.language)
        : ""

    // Reuse the same code block inside normal and collapsible presentations
    const codeBlock = check.code_excerpt ? (
        <pre
            className="check-code"
            data-language={check.language}
        >
            {/* Highlight.js escapes the code before returning syntax spans */}
            <code
                className="hljs"
                dangerouslySetInnerHTML={{
                    __html: highlightedCode
                }}
            />
        </pre>
    ) : null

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

                {/* Collapse long evidence without rchanging source lines */}
                {check.is_long_excerpt ? (
                    <details className="check-code-disclosure">
                        <summary className="check-code-summary">
                            Show full excerpt ({check.excerpt_line_count} lines)
                        </summary>

                        {codeBlock}
                    </details>
                ) : codeBlock}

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