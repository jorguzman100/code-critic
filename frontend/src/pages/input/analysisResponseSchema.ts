import { ANALYSIS_TYPES } from "../../types"


// Accepted values to standarize AI responses
export const CHECK_STATUSES = [
    "pass",
    "needs_work",
    "review",
    "unknown",
    "not_applicable",
    "confirmed_issue"
] as const

export const SEVERITIES = [
    "none",
    "low",
    "medium",
    "high",
    "critical"
] as const

export const CONFIDENCE_LEVELS = [
    "high",
    "medium",
    "low"
] as const

export const ACTION_PRIORITIES = [
    "important",
    "recommended",
    "optional"
] as const

// The actual schema
export const ANALYSIS_RESPONSE_SCHEMA = {
    type: "object",
    additionalProperties: false,
    properties: {
        analysis_type: {
            type: "string",
            enum: [...ANALYSIS_TYPES]
        },
        summary: {
            type: "object",
            additionalProperties: false,
            properties: {
                headline: {
                    type: "string"
                },
                explanation: {
                    type: "string"
                },
                rating: {
                    type: ["string", "null"]
                },
                confidence: {
                    type: "string",
                    enum: [...CONFIDENCE_LEVELS]
                }
            },
            required: [
                "headline",
                "explanation",
                "rating",
                "confidence"
            ]
        },
        metrics: {
            type: "array",
            minItems: 3,
            maxItems: 3,
            items: {
                type: "object",
                additionalProperties: false,
                properties: {
                    id: {
                        type: "string",
                        pattern: "^[a-z][a-z0-9_]*$"
                    },
                    label: {
                        type: "string"
                    },
                    explanation: {
                        type: "string"
                    },
                    checks: {
                        type: "array",
                        minItems: 3,
                        maxItems: 3,
                        items: {
                            type: "object",
                            additionalProperties: false,
                            properties: {
                                id: {
                                    type: "string",
                                    pattern: "^[a-z][a-z0-9_]*$"
                                },
                                label: {
                                    type: "string"
                                },
                                explanation: {
                                    type: "string"
                                },
                                status: {
                                    type: "string",
                                    enum: [...CHECK_STATUSES]
                                },
                                status_label: {
                                    type: "string"
                                },
                                severity: {
                                    type: "string",
                                    enum: [...SEVERITIES]
                                },
                                display_value: {
                                    type: "string",
                                    minLength: 1
                                },
                                evidence: {
                                    type: "array",
                                    minItems: 1,
                                    maxItems: 3,
                                    items: {
                                        type: "object",
                                        additionalProperties: false,
                                        properties: {
                                            line_start: {
                                                type: ["integer", "null"],
                                                minimum: 1
                                            },
                                            line_end: {
                                                type: ["integer", "null"],
                                                minimum: 1
                                            },
                                            description: {
                                                type: "string"
                                            }
                                        },
                                        required: [
                                            "line_start",
                                            "line_end",
                                            "description"
                                        ]
                                    }
                                },
                                actions: {
                                    type: "array",
                                    maxItems: 2,
                                    items: {
                                        type: "object",
                                        additionalProperties: false,
                                        properties: {
                                            priority: {
                                                type: "string",
                                                enum: [...ACTION_PRIORITIES]
                                            },
                                            line_start: {
                                                type: ["integer", "null"],
                                                minimum: 1
                                            },
                                            line_end: {
                                                type: ["integer", "null"],
                                                minimum: 1
                                            },
                                            description: {
                                                type: "string"
                                            }
                                        },
                                        required: [
                                            "priority",
                                            "line_start",
                                            "line_end",
                                            "description"
                                        ]
                                    }
                                }
                            },
                            required: [
                                "id",
                                "label",
                                "explanation",
                                "status",
                                "status_label",
                                "severity",
                                "display_value",
                                "evidence",
                                "actions"
                            ]
                        }
                    }
                },
                required: [
                    "id",
                    "label",
                    "explanation",
                    "checks"
                ]
            }
        }
    },
    required: [
        "analysis_type",
        "summary",
        "metrics"
    ]
}