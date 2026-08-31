import type { AIRequest, AIResult, OllamaResponse, OpenAIResponse } from "./types.ts"

// Read provider settings only on the backend
const getProvider = () => {
    const provider =
        process.env.AI_PROVIDER?.toLowerCase() ?? "ollama"

    if (provider !== "ollama" && provider !== "openai") {
        throw new Error(
            "AI_PROVIDER must be either ollama or openai"
        )
    }

    return provider
}

const getModel = (provider: "ollama" | "openai") => {
    if (provider === "openai") {
        return process.env.OPENAI_MODEL ?? "gpt-5.6-sol"
    }

    return process.env.OLLAMA_MODEL ?? "qwen2.5-coder:7b"
}

const getTimeout = () => {
    return Number(process.env.AI_TIMEOUT_MS) || 60_000
}

// Find the structured text returned by the OpenAI Responses API
const extractOpenAIText = (
    response: OpenAIResponse
): string => {
    for (const outputItem of response.output ?? []) {
        for (const contentItem of outputItem.content ?? []) {
            if (
                contentItem.type === "output_text" &&
                typeof contentItem.text === "string"
            ) {
                return contentItem.text.trim()
            }
        }
    }

    throw new Error("OpenAI returned an empty response")
}

const generateWithOpenAI = async (
    request: AIRequest,
    model: string
): Promise<AIResult> => {
    const apiKey = process.env.OPENAI_API_KEY

    if (!apiKey) {
        throw new Error(
            "OpenAI is selected but OPENAI_API_KEY is missing"
        )
    }

    // Structured output is optional for sample-code generation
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

    const response = await fetch(
        "https://api.openai.com/v1/responses",
        {
            method: "POST",
            signal: AbortSignal.timeout(getTimeout()),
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
        // Read the provider error so common failures can be explained clearly
        const providerError = await response
            .json()
            .catch(() => null)

        // Keep the complete provider response in the backend terminal
        console.error(
            "OpenAI request failed",
            providerError
        )

        const errorCode = providerError?.error?.code

        if (errorCode === "billing_not_active") {
            throw new Error(
                "OpenAI API billing is not active. Check the API billing settings for the account connected to this key"
            )
        }

        if (response.status === 401) {
            throw new Error(
                "The OpenAI API key is missing or invalid"
            )
        }

        if (response.status === 429) {
            throw new Error(
                "OpenAI has reached an API rate or usage limit. Wait or check the API usage settings"
            )
        }

        throw new Error(
            "OpenAI could not complete the request"
        )
    }
    const responseBody =
        await response.json() as OpenAIResponse

    return {
        content: extractOpenAIText(responseBody),
        provider: "OpenAI",
        model
    }
}

const generateWithOllama = async (
    request: AIRequest,
    model: string
): Promise<AIResult> => {
    const baseUrl =
        process.env.OLLAMA_BASE_URL ??
        "http://127.0.0.1:11434"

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

    const response = await fetch(
        `${baseUrl}/api/chat`,
        {
            method: "POST",
            signal: AbortSignal.timeout(getTimeout()),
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
                    num_predict:
                        request.generation_params.max_tokens,
                    temperature:
                        request.generation_params.temperature,
                    top_p:
                        request.generation_params.top_p
                }
            })
        }
    )

    if (!response.ok) {
        const providerError = await response.text()

        // Keep technical provider details on the server
        console.error("Ollama request failed", providerError)

        throw new Error(
            "Ollama could not complete the request"
        )
    }

    const responseBody =
        await response.json() as OllamaResponse

    const content =
        responseBody.message?.content?.trim()

    if (!content) {
        throw new Error("Ollama returned an empty response")
    }

    return {
        content,
        provider: "Ollama",
        model
    }
}

// Select one provider from the backend environment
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

export const getAISettings = () => {
    const provider = getProvider()

    return {
        provider,
        model: getModel(provider),
        timeout_ms: getTimeout()
    }
}