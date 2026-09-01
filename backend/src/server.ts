import express, { type ErrorRequestHandler, type RequestHandler } from "express"

import { generateAIResponse, getAISettings } from "./ai.ts"
import {
    AppError,
    getErrorResponse,
    normalizeError
} from "./errorHandling.ts"
import { type AIRequest } from "./types.ts"

const app = express()
const port = 3001

// Allow validated code and prompts while rejecting unexpectedly large bodies
app.use(express.json({
    limit: "2mb"
}))

const isObject = (value: unknown): value is Record<string, unknown> => {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

const isNumberBetween = (
    value: unknown,
    minimum: number,
    maximum: number
) => {
    return typeof value === "number" &&
        Number.isFinite(value) &&
        value >= minimum &&
        value <= maximum
}

// API reliability starts by rejecting incomplete requests before provider calls
const isValidAIRequest = (value: unknown): value is AIRequest => {
    if (!isObject(value) || !isObject(value.generation_params)) {
        return false
    }

    const settings = value.generation_params

    return (
        typeof value.prompt === "string" &&
        Boolean(value.prompt.trim()) &&
        (
            value.system_prompt === undefined ||
            typeof value.system_prompt === "string"
        ) &&
        (
            value.response_schema === undefined ||
            isObject(value.response_schema)
        ) &&
        isNumberBetween(settings.temperature, 0, 2) &&
        Number.isInteger(settings.max_tokens) &&
        isNumberBetween(settings.max_tokens, 1, 9000) &&
        isNumberBetween(settings.top_p, 0, 1)
    )
}

app.get("/api/health", (_req, res) => {
    res.json({
        status: "ready",
        service: "code-critic-backend"
    })
})

// Frontend can read provider information without seeing secrets
app.get("/api/settings", (_req, res, next) => {
    try {
        res.json(getAISettings())
    } catch (error) {
        next(error)
    }
})

const handleAIRequest: RequestHandler = async (req, res, next) => {
    if (!isValidAIRequest(req.body)) {
        next(new AppError("REQUEST_INVALID", "AI request validation failed"))
        return
    }

    try {
        const result = await generateAIResponse(req.body)
        res.json(result)
    } catch (error) {
        next(error)
    }
}

app.post("/api/analysis", handleAIRequest)
app.post("/api/generate-code", handleAIRequest)

// Return the standard envelope for unknown API paths
app.use((_req, _res, next) => {
    next(new AppError("API_ROUTE_NOT_FOUND"))
})

// Keep one final boundary for JSON parser, route, provider, and unknown errors
const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
    let appError: AppError

    if (isObject(error) && error.type === "entity.too.large") {
        appError = new AppError(
            "REQUEST_TOO_LARGE",
            "Express JSON body limit was exceeded"
        )
    } else if (isObject(error) && error.type === "entity.parse.failed") {
        appError = new AppError(
            "REQUEST_BODY_INVALID",
            "Express could not parse the JSON request body"
        )
    } else {
        appError = normalizeError(error)
    }

    const response = getErrorResponse(appError)

    // Logs keep diagnostics useful without printing source code, or prompts
    console.error(
        `[${appError.code}]`,
        appError.technicalDetails ?? appError.message
    )

    res.status(response.status).json(response.body)
}

app.use(handleError)

app.listen(port, () => {
    console.log(
        `Code Critic API running at http://127.0.0.1:${port}`
    )
})
