// I used AI to create this code 
// since knowing all the paterns to identify each programming language is out of our capabilities 
// and it is not the core of this project.

export type SupportedLanguage =
    | "javascript"
    | "typescript"
    | "python"
    | "java"
    | "html"
    | "css"
    | "json"
    | "unknown";

export type LanguageDetection = {
    language: SupportedLanguage;
    confidence: "high" | "medium" | "low";
    score: number;
};

export type CodeValidation = LanguageDetection & {
    valid: boolean;
    reason: string;
    lineCount: number;
};

// File extensions are stronger evidence than individual syntax patterns
const extensionLanguages: Record<string, SupportedLanguage> = {
    js: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    py: "python",
    java: "java",
    html: "html",
    htm: "html",
    css: "css",
    json: "json",
};

// Count up to three matches so one repeated pattern does not dominate
const countMatches = (code: string, pattern: RegExp) => {
    return Math.min(code.match(pattern)?.length ?? 0, 3);
};

export const detectCodeLanguage = (
    code: string,
    fileName = "",
): LanguageDetection => {
    const trimmedCode = code.trim();

    if (!trimmedCode) {
        return {
            language: "unknown",
            confidence: "low",
            score: 0,
        };
    }

    // Valid objects and arrays are strong JSON evidence
    if (
        trimmedCode.startsWith("{") ||
        trimmedCode.startsWith("[")
    ) {
        try {
            JSON.parse(trimmedCode);

            return {
                language: "json",
                confidence: "high",
                score: 20,
            };
        } catch {
            // Continue checking because JavaScript can also start with braces
        }
    }

    const scores: Record<
        Exclude<SupportedLanguage, "unknown">,
        number
    > = {
        javascript: 0,
        typescript: 0,
        python: 0,
        java: 0,
        html: 0,
        css: 0,
        json: 0,
    };

    // Add a strong score when the file extension is recognized
    const extension = fileName.split(".").pop()?.toLowerCase();
    const extensionLanguage = extension
        ? extensionLanguages[extension]
        : undefined;

    if (extensionLanguage && extensionLanguage !== "unknown") {
        scores[extensionLanguage] += 6;
    }

    const rules = {
        javascript: [
            { pattern: /\b(const|let|var)\s+\w+/g, weight: 2 },
            { pattern: /\bfunction\s+\w*\s*\(/g, weight: 3 },
            { pattern: /=>/g, weight: 2 },
            { pattern: /\b(console|document|window)\./g, weight: 2 },
            { pattern: /\b(import|export)\s+/g, weight: 2 },
        ],
        typescript: [
            { pattern: /\b(interface|type|enum)\s+\w+/g, weight: 4 },
            { pattern: /\b(import|export)\s+type\b/g, weight: 4 },
            {
                pattern:
                    /\w+\s*:\s*(string|number|boolean|unknown|never|any)\b/g,
                weight: 3,
            },
            {
                pattern: /\bas\s+(const|string|number|boolean|unknown)\b/g,
                weight: 2,
            },
        ],
        python: [
            { pattern: /^\s*def\s+\w+\s*\(/gm, weight: 4 },
            { pattern: /^\s*class\s+\w+.*:/gm, weight: 4 },
            { pattern: /^\s*(from|import)\s+\w+/gm, weight: 2 },
            { pattern: /^\s*(if|for|while|elif|else).*:/gm, weight: 2 },
            { pattern: /\b(None|True|False|self)\b/g, weight: 2 },
        ],
        java: [
            { pattern: /\bpublic\s+class\s+\w+/g, weight: 6 },
            { pattern: /\bstatic\s+void\s+main\s*\(/g, weight: 6 },
            { pattern: /\bSystem\.out\./g, weight: 4 },
            { pattern: /^\s*package\s+[\w.]+;/gm, weight: 4 },
            { pattern: /^\s*import\s+[\w.]+;/gm, weight: 2 },
        ],
        html: [
            { pattern: /<!doctype\s+html>/gi, weight: 8 },
            { pattern: /<\/?(html|head|body|main|div|section)\b/gi, weight: 3 },
            { pattern: /<\/?[a-z][\w-]*\b[^>]*>/gi, weight: 1 },
        ],
        css: [
            { pattern: /(^|\})\s*[^{}]+\s*\{/gm, weight: 2 },
            { pattern: /^\s*[\w-]+\s*:\s*[^;{}]+;/gm, weight: 2 },
            { pattern: /@(media|keyframes|supports|import)\b/g, weight: 3 },
        ],
        json: [
            { pattern: /^\s*"[^"]+"\s*:/gm, weight: 2 },
        ],
    };

    // Add each language's syntax-pattern scores
    for (const language of Object.keys(rules) as Array<
        keyof typeof rules
    >) {
        for (const rule of rules[language]) {
            scores[language] +=
                countMatches(code, rule.pattern) * rule.weight;
        }
    }

    const sortedScores = Object.entries(scores).sort(
        ([, firstScore], [, secondScore]) =>
            secondScore - firstScore,
    );

    const [bestLanguage, bestScore] = sortedScores[0];
    const secondScore = sortedScores[1][1];
    const scoreDifference = bestScore - secondScore;

    // Very low scores are probably plain text or unsupported code
    if (bestScore < 4) {
        return {
            language: "unknown",
            confidence: "low",
            score: bestScore,
        };
    }

    let confidence: LanguageDetection["confidence"] = "low";

    if (bestScore >= 10 && scoreDifference >= 4) {
        confidence = "high";
    } else if (bestScore >= 6 && scoreDifference >= 2) {
        confidence = "medium";
    }

    return {
        language: bestLanguage as SupportedLanguage,
        confidence,
        score: bestScore,
    };
};

export const validateCodeInput = (
    code: string,
    fileName = "",
): CodeValidation => {
    const trimmedCode = code.trim();
    const lineCount = code
        ? code.replace(/\r\n/g, "\n").split("\n").length
        : 0;

    if (!trimmedCode) {
        return {
            valid: false,
            reason: "Enter or upload source code",
            language: "unknown",
            confidence: "low",
            score: 0,
            lineCount,
        };
    }

    // The project requires submissions between 100 and 500 lines
    if (lineCount < 100) {
        return {
            valid: false,
            reason: "Code must contain at least 100 lines",
            language: "unknown",
            confidence: "low",
            score: 0,
            lineCount,
        };
    }

    if (lineCount > 500) {
        return {
            valid: false,
            reason: "Code cannot contain more than 500 lines",
            language: "unknown",
            confidence: "low",
            score: 0,
            lineCount,
        };
    }

    const detection = detectCodeLanguage(code, fileName);

    if (detection.language === "unknown") {
        return {
            valid: false,
            reason: "The text does not look like supported source code",
            ...detection,
            lineCount,
        };
    }

    // JSON can be validated accurately with the built-in parser
    if (detection.language === "json") {
        try {
            JSON.parse(trimmedCode);
        } catch {
            return {
                valid: false,
                reason: "The JSON syntax is invalid",
                ...detection,
                lineCount,
            };
        }
    }

    const nonEmptyLines = code
        .split(/\r?\n/)
        .filter((line) => line.trim());

    // Recognize common code punctuation, keywords, tags, and selectors
    const codeLikeLinePattern =
        /[{}()[\];=]|^\s*(def|class|function|const|let|var|import|from|public|private|if|elif|else|for|while|return|try|catch|interface|type)\b|^\s*<\/?[a-z][^>]*>|^\s*[@.#]?[a-zA-Z][\w-]*[^{}]*\{/;

    const codeLikeLines = nonEmptyLines.filter((line) =>
        codeLikeLinePattern.test(line),
    ).length;

    const minimumCodeLines = Math.max(
        3,
        Math.ceil(nonEmptyLines.length * 0.1),
    );

    if (codeLikeLines < minimumCodeLines) {
        return {
            valid: false,
            reason: "The input contains too little recognizable code",
            ...detection,
            lineCount,
        };
    }

    return {
        valid: true,
        reason: "Valid code input",
        ...detection,
        lineCount,
    };
};