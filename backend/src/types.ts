// Shared request shape used by both supported AI providers
export type AIRequest = {
    system_prompt?: string
    prompt: string
    response_schema?: Record<string, unknown>
    generation_params: {
        temperature: number
        max_tokens: number
        top_p: number
    }
}

export type AIResult = {
    content: string
    provider: "Ollama" | "OpenAI"
    model: string
}

export type OpenAIResponse = {
    output?: Array<{
        content?: Array<{
            type?: string
            text?: string
        }>
    }>
}

export type OllamaResponse = {
    message?: {
        content?: string
    }
}
