import type { AISettingsState, NormalizedAnalysisInput } from "../../types"
import { ANALYSIS_SYSTEM_PROMPT, createAnalysisPrompt, createInputCodePrompt } from "./analysisPrompts"
import { createAnalysisResponseSchema } from "./analysisResponseSchema"

type AIServiceResponse = {
    content: string
    provider: "Ollama" | "OpenAI"
    model: string
}

const FRONTEND_TIMEOUT_MS = 65_000

const cleanGeneratedCode = (code: string) => {
    return code
        .replace(/^`{3,}[^\n]*\r?\n/, "")
        .replace(/\r?\n`{3,}\s*$/, "")
        .trim()
}

// Send both providers through the same backend boundary
const sendAIRequest = async (
    path: string,
    body: Record<string, unknown>
): Promise<AIServiceResponse> => {
    const response = await fetch(path, {
        method: "POST",
        signal: AbortSignal.timeout(FRONTEND_TIMEOUT_MS),
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    })

    // Some server or routing errors may return an empty response
    let responseBody:
        Partial<AIServiceResponse> & { error?: string }

    try {
        responseBody = await response.json() as
            Partial<AIServiceResponse> & { error?: string }
    } catch {
        throw new Error(
            response.ok
                ? "The backend returned an invalid response"
                : "The backend route was not found or returned an empty response"
        )
    }

    // Backend error responses contain a safe message for the user
    if (!response.ok) {
        throw new Error(
            responseBody.error ??
            "The AI service could not complete the request"
        )
    }

    // Stop incomplete provider responses before the UI uses them
    if (
        typeof responseBody.content !== "string" ||
        (
            responseBody.provider !== "Ollama" &&
            responseBody.provider !== "OpenAI"
        ) ||
        typeof responseBody.model !== "string"
    ) {
        throw new Error(
            "The AI service returned an incomplete response"
        )
    }

    return responseBody as AIServiceResponse
}

export const generateInputCode = async (
    settings: AISettingsState
): Promise<string> => {
    const result = await sendAIRequest(
        "/api/generate-code",
        {
            prompt: createInputCodePrompt(),
            generation_params: {
                temperature: settings.temperature,
                max_tokens: settings.tokens,
                top_p: settings.top_p
            }
        }
    )

    return cleanGeneratedCode(result.content)
}

export const generateAnalysis = async (
    input: NormalizedAnalysisInput,
    setAnalysisPrompt
): Promise<AIServiceResponse> => {
    const prompt = createAnalysisPrompt(input)

    // Developer view hides the repeated source-code body
    setAnalysisPrompt(
        `${ANALYSIS_SYSTEM_PROMPT}

${createAnalysisPrompt({
            ...input,
            code: {
                ...input.code,
                content: "{{Code goes here}} (hidden from this preview)"
            }
        })}`
    )

    return sendAIRequest(
        "/api/analysis",
        {
            system_prompt: ANALYSIS_SYSTEM_PROMPT,
            prompt,
            response_schema:
                createAnalysisResponseSchema(
                    input.analysis_type
                ),
            generation_params:
                input.generation_params
        }
    )
}