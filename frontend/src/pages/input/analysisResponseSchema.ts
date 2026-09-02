import {
  ANALYSIS_CONFIG,
  getAllowedStatuses,
  type AnalysisTypeName
} from "../../types"

const CHECK_FIELDS = {
  audit_id: {
    type: "string",
    minLength: 1,
    maxLength: 60
  },

  title: {
    type: "string",
    minLength: 2,
    maxLength: 60
  },

  status: {
    type: "string",
    enum: [
      "pass",
      "needs_work",
      "confirmed_issue",
      "review",
      "not_applicable"
    ]
  },

  severity: {
    type: "string",
    enum: ["none", "low", "medium", "high", "critical"]
  },

  code_section: {
    type: "string",
    minLength: 1,
    maxLength: 80
  },

  line_start: {
    type: ["integer", "null"]
  },

  line_end: {
    type: ["integer", "null"]
  },

  explanation: {
    type: "string",
    minLength: 1,
    maxLength: 280
  },

  action: {
    type: ["string", "null"],
    minLength: 1,
    maxLength: 240
  }
}

const CHECK_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: CHECK_FIELDS,
  required: Object.keys(CHECK_FIELDS)
}

// Build the response shape required by the selected analysis type
export const createAnalysisResponseSchema = (analysisType: AnalysisTypeName) => {
  const config = ANALYSIS_CONFIG[analysisType]

  const allowedStatuses = getAllowedStatuses(analysisType)

  const analysisCheckSchema = {
    ...CHECK_SCHEMA,
    properties: {
      ...CHECK_FIELDS,
      status: {
        type: "string",
        enum: allowedStatuses
      }
    }
  }

  const metricNames = config.metrics.map(
    (metric) => metric.name
  )

  const metricProperties = Object.fromEntries(
    config.metrics.map(metric => [
      metric.name,
      {
        type: "array",

        // Every run must return exactly the configured audits
        minItems: metric.checks.length,
        maxItems: metric.checks.length,

        items: analysisCheckSchema
      }
    ])
  )

  return {
    type: "object",
    additionalProperties: false,

    properties: {
      analysis_type: {
        type: "string",
        enum: [analysisType]
      },

      summary: {
        type: "string",
        minLength: 1,
        maxLength: 400
      },

      code_purpose: {
        type: "string",
        minLength: 1,
        maxLength: 240
      },

      metrics: {
        type: "object",
        additionalProperties: false,
        properties: metricProperties,
        required: metricNames
      }
    },

    required: [
      "analysis_type",
      "summary",
      "code_purpose",
      "metrics"
    ]
  }
}
