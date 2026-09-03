export const SUPPORTED_LANGUAGES = [
    "javascript",
    "typescript",
    "python",
    "java",
    "html",
    "css",
    "sql",
    "bash",
    "powershell",
    "c",
    "cpp",
    "csharp",
    "php",
    "go",
    "rust",
    "kotlin"
] as const

export type DetectableLanguage =
    (typeof SUPPORTED_LANGUAGES)[number]

export type SupportedLanguage =
    | DetectableLanguage
    | "unknown"


// Names that cannot be formatted correctly through capitalization
const LANGUAGE_LABELS: Partial<
    Record<DetectableLanguage, string>
> = {
    javascript: "JavaScript",
    html: "HTML",
    css: "CSS",
    sql: "SQL",
    bash: "Bash/Shell",
    powershell: "PowerShell",
    typescript: "TypeScript",
    csharp: "C#",
    cpp: "C++",
    c: "C",
    php: "PHP"
}

export const getLanguageLabel = (
    language: SupportedLanguage
): string => {
    if (language === "unknown") {
        return "Unknown"
    }

    return (
        LANGUAGE_LABELS[language] ??
        language[0].toUpperCase() + language.slice(1)
    )
}

export const CODE_INPUT_LIMITS = {
    minimum: 100,
    maximum: 500
}

export const CODE_GENERATION_LANGUAGES =
    SUPPORTED_LANGUAGES
        .map(getLanguageLabel)
