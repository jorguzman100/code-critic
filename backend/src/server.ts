import express from "express"

import { generateAIResponse, getAISettings } from "./ai.ts"
import { type AIRequest } from "./types.ts"

const app = express()
const port = 3001

// Allow validated code and prompts in JSON request bodies
app.use(express.json({
    limit: "2mb"
}))

app.get("/api/health", (req, res) => {
    res.json({
        status: "ready",
        service: "code-critic-backend"
    })
})

// Frontend can read provider information without seeing secrets
app.get("/api/settings", (req, res) => {
    try {
        res.json(getAISettings())
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "AI settings are invalid"

        res.status(500).json({
            error: message
        })
    }
})

const handleAIRequest = async (req, res) => {
    const request = req.body as AIRequest

    if (
        typeof request?.prompt !== "string" ||
        !request.prompt.trim() ||
        !request.generation_params
    ) {
        res.status(400).json({
            error: "The AI request is incomplete"
        })
        return
    }

    try {
        const result =
            await generateAIResponse(request)

        res.json(result)
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "The AI service could not complete the request"

        const timedOut =
            error instanceof Error &&
            (
                error.name === "TimeoutError" ||
                message.toLowerCase().includes("timed out")
            )

        res.status(timedOut ? 504 : 502).json({
            error: timedOut
                ? "The AI service took too long to respond"
                : message
        })
    }
}

app.post("/api/analysis", handleAIRequest)
app.post("/api/generate-code", handleAIRequest)

app.listen(port, () => {
    console.log(
        `Code Critic API running at http://127.0.0.1:${port}`
    )
})