import express, { type ErrorRequestHandler, type RequestHandler } from "express"
import { join } from "node:path"

import { generateAIResponse, getAISettings } from "./ai.ts"
import {
    AppError,
    getErrorResponse,
    normalizeError
} from "./errorHandling.ts"
import { type AIRequest } from "./types.ts"

const app = express()

const port = Number(process.env.PORT) || 3001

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

// FE can read AI provider information from the BE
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

// Return the standard error only for unknown BE routes
app.use("/api", (_req, _res, next) => {
    next(new AppError("API_ROUTE_NOT_FOUND"))
})

// Docker places the production React build in this shared folder
const frontendDistPath = join(
    import.meta.dirname,
    "../../frontend/dist"
)

if (process.env.NODE_ENV === "production") {
    // Express serves the built FE and the API from one address
    app.use(express.static(frontendDistPath))

    // FE routes return React while /api routes stay in the BE
    app.get("/{*path}", (_req, res) => {
        res.sendFile(join(frontendDistPath, "index.html"))
    })
}

// Final defence for JSON parser, route, provider, and unknown errors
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

    console.error(
        `[${appError.code}]`,
        appError.technicalDetails ?? appError.message
    )

    res.status(response.status).json(response.body)
}

app.use(handleError)

// Docker and Render reach the server through this public container address
app.listen(port, "0.0.0.0", () => {
    console.log(
        `Code Critic running at http://0.0.0.0:${port}`
    )
})
