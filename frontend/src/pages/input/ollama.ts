import ollama from "ollama/browser"

export const askOllamaInputCode = async () => {
    const response = await ollama.chat({
        model: "qwen2.5-coder:7b",
        messages: [
            /* {
                role: "system",
                content: askOllamaInputCodeMessageSystem,
            }, */
            {
                role: "user",
                content: askOllamaInputCodeMessageContent(language),
            },
        ],
        options: {
            temperature: 0.2,
            num_predict: 15000,
        },
    })

    const rawCode = response.message.content

    return rawCode.replace(/^`{3,}[^\n]*\r?\n/, "")
        .replace(/\r?\n`{3,}\s*$/, "")
        .trim()
}

const languages = [
    "JavaScript",
    "HTML/CSS",
    "SQL",
    "Python",
    "Bash/Shell",
    "TypeScript",
    "Java",
    "C#",
    "C++",
    "PowerShell",
    "C",
    "PHP",
    "Go",
    "Rust",
    "Kotlin",
    "Lua",
    "Assembly",
    "Ruby",
    "Dart",
    "Swift",
    "R",
    "Groovy",
    "Visual Basic (.NET)",
    "VBA",
    "MATLAB",
    "Perl",
    "GDScript",
    "Elixir",
    "Scala",
    "Delphi",
    "Lisp",
    "MicroPython",
    "Zig",
    "Erlang",
    "Fortran",
    "Ada",
    "F#",
    "OCaml",
    "Gleam",
    "Prolog",
    "COBOL",
    "Mojo",
]

const languageIndex = Math.floor(Math.random() * languages.length)
const language = languages[languageIndex]

// Original prompt that was consistently producing enough lines
const askOllamaInputCodeMessageContent = (language: string) => `
Return one complete source-code file for Code Critic using this language: ${language}.

MANDATORY OUTPUT RULES:

- Return raw source code only
- Never use Markdown code fences
- Never write an introduction or explanation
- The first character of your response must be part of the source code
- Generate between 150 and 200 physical source-code lines
- Put each statement, declaration, property, rule, or instruction on its own physical line
- Before responding, silently count the physical lines
- If the result has fewer than 150 lines, expand the program with additional real functionality
- Do not finish the response until the program contains at least 150 physical lines

PROGRAM REQUIREMENTS:

- Create a realistic, self-contained, single-file application
- Choose a clear application scenario
- Use one programming language consistently
- Prefer the language standard library
- Do not use external packages
- Include at least 8 substantial functions, classes, procedures, queries, sections, rules, or equivalent language structures
- Include realistic data structures or sample data
- Include input validation
- Include data creation and updates
- Include searching, filtering, or transformation
- Include at least one calculation
- Include formatted output or report generation
- Include error handling where the language supports it
- Include a realistic entry point or usage example
- Include natural strengths and tradeoffs that different code-analysis types can review
- Use helpful comments only where natural

FORBIDDEN PADDING:

- No repeated comments
- No numbered evidence markers
- No repeated assignments
- No meaningless placeholder functions
- No blank-line padding
- No long explanatory paragraphs inside comments
- No TODO lists used only to increase the line count
- No AI claims, no Code Critic claims, no author claims, no user claims, no programing language claims

Return only the completed source-code file.
`
