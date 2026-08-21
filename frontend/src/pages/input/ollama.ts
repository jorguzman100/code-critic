import ollama from "ollama/browser"
import type { OllamaInputCodeResponse } from "../../types"

export const askOllamaInputCode = async () => {
    const response = await ollama.chat({
        model: 'gemma3:4b',
        messages: [
            {
                role: 'user',
                content: askOllamaInputCodeMessageContent
            }
        ],
        format: codeSampleSchema,
        options: {
            temperature: 0,
            num_predict: 6000
        }
    })

    const rawResponse = response.message.content

    try {
        const parsedResponse: OllamaInputCodeResponse =
            JSON.parse(rawResponse)
        return parsedResponse.code.join('\n')
    } catch {
        return rawResponse
    }
}

const supportedLanguages = [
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

// The schema constrains the JSON while Ollama generates it
const codeSampleSchema = {
    type: "object",
    properties: {
        case: {
            type: "string",
        },
        case_description: {
            type: "string",
        },
        language: {
            type: "string",
            enum: supportedLanguages,
        },
        file_name: {
            type: "string",
        },
        code: {
            type: "array",
            minItems: 100,
            maxItems: 100,

            // Every array item must be one non-empty code line
            items: {
                type: "string",
                minLength: 1,
                pattern: "^[^\\r\\n]+$",
            },
        },
    },
    required: [
        "case",
        "case_description",
        "language",
        "file_name",
        "code",
    ],
    additionalProperties: false,
}

const askOllamaInputCodeMessageContent = `
Generate exactly one realistic, self-contained source-code sample for Code Critic.

Choose any language allowed by the response schema. Treat every allowed language as eligible instead of always choosing popular languages.

Choose a realistic application scenario, such as order processing, inventory management, authentication, file processing, API handling, reporting, automation, database queries, game logic, scientific calculations, embedded systems, or developer tooling.

The case name must describe the application scenario, not an analysis type.

The generated code must not target one specific analysis type. A user may later analyze it for quality, security, performance, maintainability, or any combination of them.

The code may contain a believable mixture of good implementation choices and natural tradeoffs. Do not deliberately include every possible problem.

Code requirements:

- Produce valid and recognizable code in the selected language
- Use a realistic filename and matching extension
- Use one language consistently
- If HTML/CSS is selected, generate HTML with embedded CSS
- Make the example self-contained where practical
- Prefer the language standard library
- Avoid external packages unless essential
- Include helpful comments only when the language supports comments
- Make comments useful to a beginner
- Do not explicitly label problems for the analyzer
- Do not pad the code with repeated statements, numbered markers, placeholder comments, or meaningless lines
- Include enough real logic for different analysis types to produce meaningful results
- Do not analyze, repair, improve, or explain the generated code

Return only the structured JSON required by the supplied schema.
`