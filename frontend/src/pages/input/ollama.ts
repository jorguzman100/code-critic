import ollama, { type ChatRequest } from "ollama/browser"

import type {
    AISettingsState,
    NormalizedAnalysisInput
} from "../../types"

import {
    ANALYSIS_SYSTEM_PROMPT,
    createAnalysisPrompt,
    createInputCodePrompt
} from "./ollamaPrompts"

import { createAnalysisResponseSchema } from "./analysisResponseSchema"


// Keep provider-specific configuration in the provider service
// "qwen2.5-coder:7b" // "deepseek-coder:6.7b-instruct"
export const MODEL = "qwen2.5-coder:7b" 

const CONTEXT_WINDOW = 32768
const KEEP_ALIVE = "30m"

type CompleteChatRequest = ChatRequest & {
    stream: false
}


// Translate application settings into Ollama option names
const createOllamaOptions = ({
    temperature,
    tokens,
    top_p
}: AISettingsState) => {
    return {
        num_ctx: CONTEXT_WINDOW,
        num_predict: tokens,
        temperature,
        top_p
    }
}

const cleanGeneratedCode = (code) => {
  return code
    .replace(/^`{3,}[^\n]*\r?\n/, "")
    .replace(/\r?\n`{3,}\s*$/, "")
    .trim()
}


// Return only the generated content and hide provider errors from the UI
const sendOllamaRequest = async (
    request: CompleteChatRequest
): Promise<string> => {
    try {
        const response = await ollama.chat(request)
        const content = response.message.content.trim()

        if (!content) {
            throw new Error("Ollama returned an empty response")
        }

        return content
    } catch (error) {
        console.error("Ollama request failed", error)

        // Preserve and rethrow the original error
        throw error
    }
}


// Generate sample code before normalized analysis input exists
export const generateInputCode = async (
    settings: AISettingsState
): Promise<string> => {
    const inputCode = await sendOllamaRequest(
        {
            model: MODEL,
            messages: [
                {
                    role: "user",
                    content: createInputCodePrompt()
                }
            ],
            stream: false,
            keep_alive: KEEP_ALIVE,
            options: createOllamaOptions(settings)
        }
    )
    return cleanGeneratedCode(inputCode)
}


// Generate one structured analysis from validated normalized input
export const generateAnalysis = async (
    input: NormalizedAnalysisInput,
    setAnalysisPrompt
): Promise<string> => {
    const settings: AISettingsState = {
        temperature: input.generation_params.temperature,
        tokens: input.generation_params.max_tokens,
        top_p: input.generation_params.top_p
    }
    setAnalysisPrompt(
`${ANALYSIS_SYSTEM_PROMPT}

${createAnalysisPrompt({
    ...input,
    code: {
        ...input.code,
        content: '{{Code goes here}} (not displayed to avoid huge string)'
    }
})}
`
    )

    return sendOllamaRequest(
        {
            model: MODEL,
            messages: [
                {
                    role: "system",
                    content: ANALYSIS_SYSTEM_PROMPT
                },
                {
                    role: "user",
                    content: createAnalysisPrompt(input)
                }
            ],
            stream: false,
            keep_alive: KEEP_ALIVE,
            format: createAnalysisResponseSchema(input.analysis_type),
            options: createOllamaOptions(settings)
        }
    )
}