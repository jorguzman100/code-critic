import type {
    AISettingsState,
    ApiErrorDetails,
    NormalizedAnalysisInput
} from "../../types"
import type { Dispatch, SetStateAction } from "react"
import { ANALYSIS_SYSTEM_PROMPT, createAnalysisPrompt, createInputCodePrompt } from "./analysisPrompts"
import { createAnalysisResponseSchema } from "./analysisResponseSchema"

type AIServiceResponse = {
    content: string
    provider: "Ollama" | "OpenAI"
    model: string
}

// Browser-only failures cannot come from the backend error catalog
const CLIENT_ERROR_CATALOG = {
    BACKEND_UNAVAILABLE: {
        code: "BACKEND_UNAVAILABLE",
        message: "The application backend is unavailable.",
        action: "Check that the backend is running and reachable, then try again."
    },
    BACKEND_RESPONSE_INVALID: {
        code: "BACKEND_RESPONSE_INVALID",
        message: "The backend returned an unexpected response.",
        action: "Try again. If the problem continues, check the backend logs."
    },
    CLIENT_REQUEST_TIMEOUT: {
        code: "CLIENT_REQUEST_TIMEOUT",
        message: "The browser stopped waiting for the request.",
        action: "Try again with shorter code or fewer output tokens."
    },
    UNEXPECTED_CLIENT_ERROR: {
        code: "UNEXPECTED_CLIENT_ERROR",
        message: "The application could not complete the request.",
        action: "Try again. If the problem continues, reload the application."
    }
} satisfies Record<string, ApiErrorDetails>

// Preserve structured error details while using the normal Error flow
class ApiRequestError extends Error {
    details: ApiErrorDetails

    constructor(details: ApiErrorDetails) {
        super(details.message)
        this.name = "ApiRequestError"
        this.details = details
    }
}

const isObject = (value: unknown): value is Record<string, unknown> => {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

const isApiErrorDetails = (value: unknown): value is ApiErrorDetails => {
    return isObject(value) &&
        typeof value.code === "string" &&
        typeof value.message === "string" &&
        typeof value.action === "string"
}

// Components use one helper instead of rebuilding fallback messages
export const getApiErrorDetails = (error: unknown): ApiErrorDetails => {
    return error instanceof ApiRequestError
        ? error.details
        : CLIENT_ERROR_CATALOG.UNEXPECTED_CLIENT_ERROR
}

// Read the shared timeout from BE settings before an AI request
const getRequestTimeout = async (): Promise<number> => {
    let response: Response

    try {
        response = await fetch("/api/settings")
    } catch {
        throw new ApiRequestError(
            CLIENT_ERROR_CATALOG.BACKEND_UNAVAILABLE
        )
    }

    let responseBody: unknown

    try {
        responseBody = await response.json()
    } catch {
        throw new ApiRequestError(
            response.ok
                ? CLIENT_ERROR_CATALOG.BACKEND_RESPONSE_INVALID
                : CLIENT_ERROR_CATALOG.BACKEND_UNAVAILABLE
        )
    }

    if (!response.ok) {
        if (
            isObject(responseBody) &&
            isApiErrorDetails(responseBody.error)
        ) {
            throw new ApiRequestError(responseBody.error)
        }

        throw new ApiRequestError(
            CLIENT_ERROR_CATALOG.BACKEND_UNAVAILABLE
        )
    }

    if (
        !isObject(responseBody) ||
        !Number.isInteger(responseBody.timeout_ms) ||
        Number(responseBody.timeout_ms) <= 0
    ) {
        throw new ApiRequestError(
            CLIENT_ERROR_CATALOG.BACKEND_RESPONSE_INVALID
        )
    }

    return Number(responseBody.timeout_ms)
}

const cleanGeneratedCode = (code: string) => {
    return code
        .replace(/^`{3,}[^\n]*\r?\n/, "")
        .replace(/\r?\n`{3,}\s*$/, "")
        .trim()
}

// Send both providers through the same BE boundary
const sendAIRequest = async (
    path: string,
    body: Record<string, unknown>
): Promise<AIServiceResponse> => {
    const requestTimeoutMs = await getRequestTimeout()
    let response: Response

    try {
        response = await fetch(path, {
            method: "POST",
            signal: AbortSignal.timeout(requestTimeoutMs),
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
        })
    } catch (error) {
        if (
            error instanceof Error &&
            (error.name === "TimeoutError" || error.name === "AbortError")
        ) {
            throw new ApiRequestError(
                CLIENT_ERROR_CATALOG.CLIENT_REQUEST_TIMEOUT
            )
        }

        throw new ApiRequestError(
            CLIENT_ERROR_CATALOG.BACKEND_UNAVAILABLE
        )
    }

    // Even HTTP success must contain readable JSON
    let responseBody: unknown

    try {
        responseBody = await response.json()
    } catch {
        throw new ApiRequestError(
            response.ok
                ? CLIENT_ERROR_CATALOG.BACKEND_RESPONSE_INVALID
                : CLIENT_ERROR_CATALOG.BACKEND_UNAVAILABLE
        )
    }

    // Preserve the provider-neutral error prepared by the BE
    if (!response.ok) {
        if (
            isObject(responseBody) &&
            isApiErrorDetails(responseBody.error)
        ) {
            throw new ApiRequestError(responseBody.error)
        }

        throw new ApiRequestError(
            CLIENT_ERROR_CATALOG.BACKEND_RESPONSE_INVALID
        )
    }

    // Stop incomplete provider responses before the UI uses them
    if (
        !isObject(responseBody) ||
        typeof responseBody.content !== "string" ||
        !responseBody.content.trim() ||
        (
            responseBody.provider !== "Ollama" &&
            responseBody.provider !== "OpenAI"
        ) ||
        typeof responseBody.model !== "string" ||
        !responseBody.model.trim()
    ) {
        throw new ApiRequestError(
            CLIENT_ERROR_CATALOG.BACKEND_RESPONSE_INVALID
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
    setAnalysisPrompt: Dispatch<SetStateAction<string | undefined>>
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
