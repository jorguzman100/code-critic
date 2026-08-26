import { ANALYSIS_CONFIG } from "../../types"

const CHECK_FIELDS = {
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
      "unknown",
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

export const createAnalysisResponseSchema = (analysisType) => {
  const metricNames = ANALYSIS_CONFIG[analysisType].metrics.map(
    (metric) => metric.name
  )

  const metricProperties = Object.fromEntries(
    metricNames.map((name) => [
      name,
      {
        type: "array",
        minItems: 1,
        items: CHECK_SCHEMA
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
      "metrics"
    ]
  }
}