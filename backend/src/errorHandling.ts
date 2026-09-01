export const ERROR_CATALOG = {
    // Request errors are returned before calling an AI provider
    REQUEST_INVALID: {
        status: 400,
        message: "The request contains missing or invalid values.",
        action: "Review the submitted input and AI settings, then try again."
    },
    REQUEST_BODY_INVALID: {
        status: 400,
        message: "The request body is not valid JSON.",
        action: "Send a valid JSON request body and try again."
    },
    REQUEST_TOO_LARGE: {
        status: 413,
        message: "The request is too large for the backend to process.",
        action: "Submit a smaller code sample and try again."
    },
    API_ROUTE_NOT_FOUND: {
        status: 404,
        message: "The requested backend route was not found.",
        action: "Check that the frontend and backend versions match, then try again."
    },
    // AI errors cover configuration, availability, limits, and response validation
    AI_CONFIGURATION_INVALID: {
        status: 503,
        message: "The AI service is not configured correctly.",
        action: "Check the backend AI provider, model, URL, and timeout settings."
    },
    AI_AUTHENTICATION_FAILED: {
        status: 503,
        message: "The AI service could not authenticate the request.",
        action: "Check the backend API key and its permissions, then try again."
    },
    AI_ACCOUNT_UNAVAILABLE: {
        status: 503,
        message: "The AI account cannot currently process requests.",
        action: "Check the account billing and usage limits, then try again."
    },
    AI_SERVICE_UNAVAILABLE: {
        status: 503,
        message: "The AI service is temporarily unavailable.",
        action: "Check that the service is running and reachable, then try again."
    },
    AI_REQUEST_TIMEOUT: {
        status: 504,
        message: "The AI service took too long to respond.",
        action: "Try again with shorter code or fewer output tokens."
    },
    AI_RATE_LIMITED: {
        status: 429,
        message: "The AI service is temporarily limiting requests.",
        action: "Wait a moment, then try again."
    },
    AI_REQUEST_REJECTED: {
        status: 502,
        message: "The AI service rejected the request.",
        action: "Check the configured model and request settings, then try again."
    },
    AI_RESPONSE_NOT_JSON: {
        status: 502,
        message: "The AI service returned data the backend could not read.",
        action: "Try the request again. If it continues, check the selected model."
    },
    AI_RESPONSE_INVALID_SHAPE: {
        status: 502,
        message: "The AI service returned an unexpected response format.",
        action: "Try the request again. If it continues, check the selected model."
    },
    AI_RESPONSE_EMPTY: {
        status: 502,
        message: "The AI service returned an empty response.",
        action: "Try again with clearer input or different generation settings."
    },
    // Unexpected errors keep technical details in the backend logs
    INTERNAL_ERROR: {
        status: 500,
        message: "The backend could not complete the request.",
        action: "Try again. If the problem continues, check the backend logs."
    }
} as const

export type AppErrorCode = keyof typeof ERROR_CATALOG

export type PublicApiError = {
    code: AppErrorCode
    message: string
    action: string
}

// Store the error code separately from private server details
export class AppError extends Error {
    code: AppErrorCode
    technicalDetails?: string

    constructor(
        code: AppErrorCode,
        technicalDetails?: string
    ) {
        super(ERROR_CATALOG[code].message)
        this.name = "AppError"
        this.code = code
        this.technicalDetails = technicalDetails
    }
}

// Convert unexpected failures at the final server boundary
export const normalizeError = (error: unknown): AppError => {
    if (error instanceof AppError) {
        return error
    }

    if (
        error instanceof Error &&
        (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
        return new AppError(
            "AI_REQUEST_TIMEOUT",
            `${error.name}: ${error.message}`
        )
    }

    const technicalDetails = error instanceof Error
        ? `${error.name}: ${error.message}`
        : "An unknown non-Error value was thrown"

    return new AppError("INTERNAL_ERROR", technicalDetails)
}

// Build the same JSON error envelope for every backend route
export const getErrorResponse = (error: AppError) => {
    const definition = ERROR_CATALOG[error.code]

    return {
        status: definition.status,
        body: {
            error: {
                code: error.code,
                message: definition.message,
                action: definition.action
            } satisfies PublicApiError
        }
    }
}
