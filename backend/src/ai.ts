import { AppError, type AppErrorCode } from "./errorHandling.ts"
import type { AIRequest, AIResult, OpenAIResponse } from "./types.ts"

type AIProvider = "ollama" | "openai"

// Check provider data before reading nested values
const isObject = (value: unknown): value is Record<string, unknown> => {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

// Read the selected provider from the shared root .env file
const getProvider = (): AIProvider => {
    const provider = process.env.AI_PROVIDER?.trim().toLowerCase() ?? "openai"

    if (provider !== "ollama" && provider !== "openai") {
        throw new AppError(
            "AI_CONFIGURATION_INVALID",
            "AI_PROVIDER must be either ollama or openai"
        )
    }

    return provider
}

const getModel = (provider: AIProvider) => {
    const configuredModel = provider === "openai"
        ? process.env.OPENAI_MODEL
        : process.env.OLLAMA_MODEL

    const defaultModel = provider === "openai"
        ? "gpt-5.6-luna"
        : "qwen2.5-coder:7b"

    const model = configuredModel === undefined
        ? defaultModel
        : configuredModel.trim()

    if (!model) {
        throw new AppError(
            "AI_CONFIGURATION_INVALID",
            `${provider.toUpperCase()} model cannot be empty`
        )
    }

    return model
}

// Read the one timeout shared by BE and FE requests
const getTimeout = () => {
    const timeout = Number(process.env.AI_TIMEOUT_MS ?? "60000")

    if (
        !Number.isInteger(timeout) ||
        timeout <= 0
    ) {
        throw new AppError(
            "AI_CONFIGURATION_INVALID",
            "AI_TIMEOUT_MS must be a positive integer in .env"
        )
    }

    return timeout
}

const getOllamaBaseUrl = () => {
    const value = process.env.OLLAMA_BASE_URL?.trim() || "http://127.0.0.1:11434"

    try {
        const url = new URL(value)

        if (url.protocol !== "http:" && url.protocol !== "https:") {
            throw new Error("Unsupported URL protocol")
        }

        return value.replace(/\/$/, "")
    } catch {
        throw new AppError(
            "AI_CONFIGURATION_INVALID",
            "OLLAMA_BASE_URL must be a valid HTTP or HTTPS URL"
        )
    }
}

// API reliability: convert network and timeout failures before they reach routes
const sendProviderRequest = async (
    url: string,
    options: RequestInit
): Promise<Response> => {
    try {
        return await fetch(url, {
            ...options,
            signal: AbortSignal.timeout(getTimeout())
        })
    } catch (error) {
        if (
            error instanceof Error &&
            (error.name === "TimeoutError" || error.name === "AbortError")
        ) {
            throw new AppError(
                "AI_REQUEST_TIMEOUT",
                `${error.name}: ${error.message}`
            )
        }

        const details = error instanceof Error
            ? `${error.name}: ${error.message}`
            : "Provider fetch failed with an unknown value"

        throw new AppError("AI_SERVICE_UNAVAILABLE", details)
    }
}

// API reliability: an HTTP success still needs readable JSON
const readProviderJson = async (response: Response): Promise<unknown> => {
    try {
        return await response.json()
    } catch (error) {
        const details = error instanceof Error
            ? `${error.name}: ${error.message}`
            : "Provider response JSON parsing failed"

        throw new AppError("AI_RESPONSE_NOT_JSON", details)
    }
}

// Read only the provider error identifier - needed for safe classification
const readProviderErrorCode = async (response: Response): Promise<string | undefined> => {
    try {
        const body = await response.json() as unknown

        if (!isObject(body) || !isObject(body.error)) {
            return undefined
        }

        return typeof body.error.code === "string"
            ? body.error.code
            : undefined
    } catch {
        return undefined
    }
}

// Map both providers to the same public errors
const getProviderHttpErrorCode = (
    status: number,
    providerCode?: string
): AppErrorCode => {
    if (
        status === 402 ||
        providerCode === "billing_not_active" ||
        providerCode === "insufficient_quota"
    ) {
        return "AI_ACCOUNT_UNAVAILABLE"
    }

    if (status === 401 || status === 403) {
        return "AI_AUTHENTICATION_FAILED"
    }

    if (status === 429) {
        return "AI_RATE_LIMITED"
    }

    if (status === 408 || status === 504) {
        return "AI_REQUEST_TIMEOUT"
    }

    if (status === 404) {
        return "AI_CONFIGURATION_INVALID"
    }

    if (status >= 500) {
        return "AI_SERVICE_UNAVAILABLE"
    }

    return "AI_REQUEST_REJECTED"
}

const throwProviderHttpError = async (response: Response): Promise<never> => {
    const providerCode = await readProviderErrorCode(response)
    const code = getProviderHttpErrorCode(response.status, providerCode)
    const details = providerCode
        ? `Provider HTTP ${response.status}, code ${providerCode}`
        : `Provider HTTP ${response.status}`

    throw new AppError(code, details)
}

// API reliability: validate the OpenAI response shape before extracting text
const extractOpenAIText = (response: unknown): string => {
    if (!isObject(response) || !Array.isArray(response.output)) {
        throw new AppError(
            "AI_RESPONSE_INVALID_SHAPE",
            "OpenAI response.output is missing or is not an array"
        )
    }

    let foundTextField = false

    for (const outputItem of response.output) {
        if (!isObject(outputItem) || !Array.isArray(outputItem.content)) {
            continue
        }

        for (const contentItem of outputItem.content) {
            if (
                isObject(contentItem) &&
                contentItem.type === "output_text" &&
                typeof contentItem.text === "string"
            ) {
                foundTextField = true
                const text = contentItem.text.trim()

                if (text) {
                    return text
                }
            }
        }
    }

    if (foundTextField) {
        throw new AppError("AI_RESPONSE_EMPTY")
    }

    throw new AppError(
        "AI_RESPONSE_INVALID_SHAPE",
        "OpenAI response contains no output_text field"
    )
}

// Send request to OpenAI
const generateWithOpenAI = async (
    request: AIRequest,
    model: string
): Promise<AIResult> => {
    const apiKey = process.env.OPENAI_API_KEY?.trim()

    if (!apiKey) {
        throw new AppError(
            "AI_CONFIGURATION_INVALID",
            "OPENAI_API_KEY is missing"
        )
    }

    // Structured output for sample-code generation
    const textSettings = request.response_schema
        ? {
            format: {
                type: "json_schema",
                name: "code_critic_analysis",
                strict: true,
                schema: request.response_schema
            }
        }
        : undefined

    const response = await sendProviderRequest(
        "https://api.openai.com/v1/responses",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model,
                instructions: request.system_prompt,
                input: request.prompt,
                temperature: request.generation_params.temperature,
                top_p: request.generation_params.top_p,
                max_output_tokens: request.generation_params.max_tokens,
                // GPT-5.6 supports sampling controls when reasoning is disabled
                reasoning: {
                    effort: "none"
                },
                // Analysis requests include the required JSON schema
                text: textSettings
            })
        }
    )

    if (!response.ok) {
        await throwProviderHttpError(response)
    }

    const responseBody = await readProviderJson(response) as OpenAIResponse

    return {
        content: extractOpenAIText(responseBody),
        provider: "OpenAI",
        model
    }
}

// Send request through local Ollama
const generateWithOllama = async (
    request: AIRequest,
    model: string
): Promise<AIResult> => {
    const messages = []

    if (request.system_prompt) {
        messages.push({
            role: "system",
            content: request.system_prompt
        })
    }

    messages.push({
        role: "user",
        content: request.prompt
    })

    const response = await sendProviderRequest(
        `${getOllamaBaseUrl()}/api/chat`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model,
                messages,
                stream: false,
                keep_alive: "30m",
                format: request.response_schema,
                options: {
                    num_ctx: 32768,
                    num_predict: request.generation_params.max_tokens,
                    temperature: request.generation_params.temperature,
                    top_p: request.generation_params.top_p
                }
            })
        }
    )

    if (!response.ok) {
        await throwProviderHttpError(response)
    }

    const responseBody = await readProviderJson(response)

    if (
        !isObject(responseBody) ||
        !isObject(responseBody.message) ||
        typeof responseBody.message.content !== "string"
    ) {
        throw new AppError(
            "AI_RESPONSE_INVALID_SHAPE",
            "Ollama response.message.content is missing or is not a string"
        )
    }

    const content = responseBody.message.content.trim()

    if (!content) {
        throw new AppError("AI_RESPONSE_EMPTY")
    }

    return {
        content,
        provider: "Ollama",
        model
    }
}

// Get AI provider details from the BE .env
export const generateAIResponse = async (
    request: AIRequest
): Promise<AIResult> => {
    const provider = getProvider()
    const model = getModel(provider)

    if (provider === "openai") {
        return generateWithOpenAI(request, model)
    }

    return generateWithOllama(request, model)
}

// Share non-secret BE settings with the FE
export const getAISettings = () => {
    const provider = getProvider()

    return {
        provider,
        model: getModel(provider),
        timeout_ms: getTimeout()
    }
}
