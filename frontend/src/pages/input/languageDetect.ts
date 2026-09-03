import hljs from "highlight.js"

import type { CodeValidation, LanguageDetection } from "../../types"
import {
    CODE_INPUT_LIMITS,
    type DetectableLanguage
} from "./languages"


// Connect Highlight.js names to the simpler names used by the application
const APP_LANGUAGE_BY_HIGHLIGHT_NAME: Record<
    string,
    DetectableLanguage
> = {
    javascript: "javascript",
    typescript: "typescript",
    python: "python",
    java: "java",
    xml: "html",
    css: "css",
    sql: "sql",
    bash: "bash",
    powershell: "powershell",
    c: "c",
    cpp: "cpp",
    csharp: "csharp",
    php: "php",
    go: "go",
    rust: "rust",
    kotlin: "kotlin"
}

// Limiting auto-detection avoids unrelated grammars winning by accident
const HIGHLIGHT_LANGUAGE_SUBSET = Object.keys(
    APP_LANGUAGE_BY_HIGHLIGHT_NAME
)

const unknownDetection = (score = 0): LanguageDetection => ({
    language: "unknown",
    confidence: "low",
    score
})

// Uploaded filenames provide a strong hint through Highlight.js aliases
const getLanguageFromFileName = (
    fileName: string
): DetectableLanguage | null => {
    const extension = fileName
        .split(".")
        .pop()
        ?.toLowerCase()

    if (!extension || !fileName.includes(".")) {
        return null
    }

    for (const highlightName of HIGHLIGHT_LANGUAGE_SUBSET) {
        const languageDefinition = hljs.getLanguage(highlightName)
        const aliases = languageDefinition?.aliases ?? []

        if (
            extension === highlightName ||
            aliases.includes(extension)
        ) {
            return APP_LANGUAGE_BY_HIGHLIGHT_NAME[highlightName]
        }
    }

    return null
}

export const detectCodeLanguage = (
    code: string,
    fileName = ""
): LanguageDetection => {
    const trimmedCode = code.trim()

    if (!trimmedCode) {
        return unknownDetection()
    }

    const fileLanguage = getLanguageFromFileName(fileName)

    if (fileLanguage) {
        const highlightName = Object.entries(
            APP_LANGUAGE_BY_HIGHLIGHT_NAME
        ).find(([, language]) => language === fileLanguage)?.[0]

        const score = highlightName
            ? hljs.highlight(trimmedCode, {
                language: highlightName,
                ignoreIllegals: true
            }).relevance
            : 0

        return {
            language: fileLanguage,
            confidence: "high",
            score
        }
    }

    // Pasted code has no filename, so compare only supported languages
    const result = hljs.highlightAuto(
        trimmedCode,
        HIGHLIGHT_LANGUAGE_SUBSET
    )

    const score = result.relevance
    const secondScore = result.secondBest?.relevance ?? 0
    const scoreDifference = score - secondScore

    // Small or tied results are too ambiguous to trust
    if (
        !result.language ||
        score < 4 ||
        (score === secondScore && score < 10)
    ) {
        return unknownDetection(score)
    }

    const language =
        APP_LANGUAGE_BY_HIGHLIGHT_NAME[result.language]

    if (!language) {
        return unknownDetection(score)
    }

    let confidence: LanguageDetection["confidence"] = "low"

    if (score >= 10 && scoreDifference >= 2) {
        confidence = "high"
    } else if (score >= 6 && scoreDifference >= 1) {
        confidence = "medium"
    }

    return {
        language,
        confidence,
        score
    }
}


// Check whether brackets, braces, and parentheses close correctly
const hasBalancedDelimiters = (code: string): boolean => {
    const structuralCode = code
        // Ignore quoted strings and template strings
        .replace(
            /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/gs,
            ""
        )
        // Ignore common block and line comments
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/\/\/.*$|#.*$|--\s.*$/gm, "")

    const expectedClosingCharacter: Record<string, string> = {
        "(": ")",
        "[": "]",
        "{": "}"
    }

    const openingCharacters = Object.keys(
        expectedClosingCharacter
    )

    const closingCharacters = Object.values(
        expectedClosingCharacter
    )

    const stack: string[] = []

    for (const character of structuralCode) {
        if (openingCharacters.includes(character)) {
            stack.push(character)
            continue
        }

        if (!closingCharacters.includes(character)) {
            continue
        }

        const lastOpeningCharacter = stack.pop()

        if (
            !lastOpeningCharacter ||
            expectedClosingCharacter[lastOpeningCharacter] !== character
        ) {
            return false
        }
    }

    return stack.length === 0
}

export const validateCodeInput = (
    code: string,
    fileName = ""
): CodeValidation => {
    const trimmedCode = code.trim()

    // Normalize line endings and ignore empty lines after the source
    const normalizedCode = code
        .replace(/\r\n/g, "\n")
        .replace(/\n+$/, "")

    const lineCount = normalizedCode
        ? normalizedCode.split("\n").length
        : 0

    if (!trimmedCode) {
        return {
            valid: false,
            reason: "Enter or upload source code",
            ...unknownDetection(),
            lineCount
        }
    }

    const detection = detectCodeLanguage(code, fileName)

    // The project requires between 100 and 500 lines
    if (lineCount < CODE_INPUT_LIMITS.minimum) {
        return {
            valid: false,
            reason: "Code must contain at least 100 lines",
            ...detection,
            lineCount
        }
    }

    if (lineCount > CODE_INPUT_LIMITS.maximum) {
        return {
            valid: false,
            reason: "Code cannot contain more than 500 lines",
            ...detection,
            lineCount
        }
    }

    if (detection.language === "unknown") {
        return {
            valid: false,
            reason: "The text does not look like supported source code",
            ...detection,
            lineCount
        }
    }

    if (!hasBalancedDelimiters(code)) {
        return {
            valid: false,
            reason:
                "The code appears incomplete because a bracket, brace, or parenthesis is not closed",
            ...detection,
            lineCount
        }
    }

    const nonEmptyLines = code
        .split(/\r?\n/)
        .filter((line) => line.trim())

    // Recognize common code structure without deciding its language
    const codeLikeLinePattern =
        /[{}()[\];=]|^\s*#!|^\s*<\?(?:php)?|^\s*<\/?[a-z][^>]*>|^\s*(?:def|class|function|func|fn|sub|procedure|program|module|namespace|package|const|let|var|val|dim|import|from|using|use|with|public|private|interface|type|struct|trait|impl|if|elif|elseif|else|for|while|match|case|select|insert|update|delete|create|return|try|catch|begin|end|local|param|extends|signal|IDENTIFICATION\s+DIVISION|DATA\s+DIVISION|PROCEDURE\s+DIVISION)\b|^\s*(?:[.#][\w-]+|:root)\s*\{/i

    const codeLikeLines = nonEmptyLines.filter(
        (line) => codeLikeLinePattern.test(line)
    ).length

    const minimumCodeLines = Math.max(
        3,
        Math.ceil(nonEmptyLines.length * 0.1)
    )

    if (codeLikeLines < minimumCodeLines) {
        return {
            valid: false,
            reason: "The input contains too little recognizable code",
            ...detection,
            lineCount
        }
    }

    return {
        valid: true,
        reason: "Ready for analysis",
        ...detection,
        lineCount
    }
}
