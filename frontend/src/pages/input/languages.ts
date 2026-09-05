export const SUPPORTED_LANGUAGES = [
    "javascript",
    "html",
    "css",
    "sql",
    "python",
    "bash",
    "typescript",
    "java",
    "csharp",
    "cpp",
    "powershell",
    "c",
    "php",
    "go",
    "rust",
    "kotlin",
    "lua",
    "assembly",
    "ruby",
    "dart",
    "swift",
    "r",
    "groovy",
    "visual-basic",
    "vba",
    "matlab",
    "perl",
    "gdscript",
    "elixir",
    "scala",
    "delphi",
    "lisp",
    "micropython",
    "zig",
    "erlang",
    "fortran",
    "ada",
    "fsharp",
    "ocaml",
    "gleam",
    "prolog",
    "cobol",
    "mojo",
    "json"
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
    typescript: "TypeScript",
    csharp: "C#",
    cpp: "C++",
    powershell: "PowerShell",
    c: "C",
    php: "PHP",
    r: "R",
    "visual-basic": "Visual Basic (.NET)",
    vba: "VBA",
    matlab: "MATLAB",
    gdscript: "GDScript",
    micropython: "MicroPython",
    fsharp: "F#",
    ocaml: "OCaml",
    cobol: "COBOL",
    json: "JSON"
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
        .filter((language) => language !== "json")
        .map(getLanguageLabel)
