import type { ChangeEvent, Dispatch, MouseEvent, ReactNode, SetStateAction } from "react"

import type { SupportedLanguage } from "./pages/input/languages"



// ********** Flows **********

export const SUMMARIES = {
  input: {
    eyebrow: "INPUT",
    title: "Setup",
    description: "Paste/upload code, select one analysis type, tune parameters"
  },
  report: {
    eyebrow: "REPORT",
    title: "Analysis preview",
    description: "Overall score, key metrics, findings, recommended actions, export"
  },
  developer: {
    eyebrow: "DEVELOPER",
    title: "AI Response Review",
    description: "Normalized input, prompt, post-processing, rerun blockers"
  }
}

export type ChildrenProps = {
  children: ReactNode
}

export type FlowName = keyof typeof SUMMARIES

export type FlowSummaryProps = {
  eyebrow: string
  title: string
  description: string
}

export type FlowProps = ChildrenProps & FlowSummaryProps & {
  open: boolean
  onToggle: (open: boolean) => void
}



// ********** Code input **********

export type CodeInputProps = {
  inputCode: CodeInputState
  setInputCode: Dispatch<SetStateAction<CodeInputState>>
  aiSettings: AISettingsState,
  onLineCountChange: (lineCount: number) => void
}

export type CodeInputState = {
  fileName: string
  language: string
  lines: number
  valid: string
  code: string
}

export type CodeInputEvent =
  | ChangeEvent<HTMLTextAreaElement>
  | ChangeEvent<HTMLInputElement>
  | MouseEvent<HTMLButtonElement>

export type LanguageDetection = {
  language: SupportedLanguage;
  confidence: "high" | "medium" | "low";
  score: number;
};

export type CodeValidation = LanguageDetection & {
  valid: boolean;
  reason: string;
  lineCount: number;
};

export type LanguageRule = {
  pattern: RegExp;
  weight: number;
};

export type LanguageDefinition = {
  extensions: string[];
  rules: LanguageRule[];
};



// ********** Analysis type **********

export type AnalysisTypeProps = {
  analysis: AnalysisState
  setAnalysis: Dispatch<SetStateAction<AnalysisState>>
}

export type AnalysisState = {
  type: AnalysisTypeName
  parameters: Record<string, string>
}

export type AnalysisStatus =
  | "pass"
  | "needs_work"
  | "confirmed_issue"
  | "review"
  | "not_applicable"

export type AnalysisSeverity =
  | "none"
  | "low"
  | "medium"
  | "high"
  | "critical"

export const NAMING_CONVENTION_OPTIONS = [
  "Language default",
  "Existing code style",
  "camelCase",
  "PascalCase",
  "snake_case",
  "kebab-case"
]

export const ANALYSIS_CONFIG = {
  quality: {
    report_title: "Quality check",
    issue_status: "needs_work",

    parameters: [
      {
        name: "strictness",
        label: "Strictness",
        options: ["High", "Medium", "Low"]
      },
      {
        name: "naming_convention",
        label: "Naming conventions",
        options: NAMING_CONVENTION_OPTIONS
      },
      {
        name: "code_organization",
        label: "Code organization",
        options: [
          "Existing code style",
          "Functional modules",
          "Classes and objects",
          "Framework components",
          "Procedural or script structure"
        ]
      }
    ],

    metrics: [
      {
        name: "readability",
        label: "Readability",
        focus: "Documentation and clarity of the visible source code",
        checks: [
          {
            id: "documentation",
            title: "Documentation and comments",
            weight: 1,
            focus:
              "Check whether non-obvious logic, assumptions, and business rules are explained without requiring unnecessary comments"
          },
          {
            id: "expression_clarity",
            title: "Expression clarity",
            weight: 1,
            focus:
              "Check whether expressions, conditions, and data transformations are easy to understand"
          },
          {
            id: "magic_values",
            title: "Magic values",
            weight: 1,
            focus:
              "Check for unexplained literals whose purpose or business meaning is unclear"
          }
        ]
      },
      {
        name: "complexity",
        label: "Complexity metrics",
        focus: "Control flow, nesting, and function or method size",
        checks: [
          {
            id: "control_flow_complexity",
            title: "Control-flow complexity",
            weight: 1,
            focus:
              "Check whether branches and loops make the visible logic unnecessarily difficult to follow"
          },
          {
            id: "nesting_depth",
            title: "Nesting depth",
            weight: 1,
            focus:
              "Check whether nested conditions, loops, or callbacks make the code difficult to understand"
          },
          {
            id: "function_size",
            title: "Function size",
            weight: 1,
            focus:
              "Check whether functions or methods contain too much logic or too many responsibilities"
          }
        ]
      },
      {
        name: "best_practices",
        label: "Best-practice checks",
        focus: "Naming, organization, error handling, duplication, and language idioms",
        checks: [
          {
            id: "naming_conventions",
            title: "Naming conventions",
            weight: 1,
            focus:
              "Check identifiers against the selected naming convention and the detected language"
          },
          {
            id: "code_organization",
            title: "Code organization",
            weight: 1,
            focus:
              "Check the visible structure against the selected code-organization preference"
          },
          {
            id: "error_handling",
            title: "Error handling",
            weight: 1,
            focus:
              "Check whether visible failure paths are handled clearly and appropriately"
          },
          {
            id: "duplication_and_idioms",
            title: "Duplication and language idioms",
            weight: 1,
            focus:
              "Check for duplicated logic and missed language-specific practices"
          }
        ]
      }
    ],

    prompt_rules: [
      "Apply the selected strictness level when deciding which problems are important enough to report",
      "Apply the selected naming convention only where it is valid for the detected language",
      "Evaluate organization against the selected code organization preference",
      "Always include one readability check for documentation and inline comments; require comments only where non-obvious logic, business rules, or assumptions need explanation"
    ],

    sources: [
      {
        label: "Primary · Google code review",
        url: "https://google.github.io/eng-practices/review/reviewer/looking-for.html"
      },
      {
        label: "Alt · ISO/IEC 5055",
        url: "https://www.iso.org/standard/80623.html"
      },
      {
        label: "Alt · ISO/IEC 25010",
        url: "https://www.iso.org/standard/78176.html"
      }
    ]
  },

  security: {
    report_title: "Security risk assessment",
    issue_status: "confirmed_issue",

    parameters: [
      {
        name: "framework",
        label: "Security framework",
        options: [
          "OWASP Secure Code Review",
          "OWASP ASVS",
          "OWASP Top 10 + CWE",
          "CWE"
        ]
      },
      {
        name: "severity_threshold",
        label: "Severity threshold",
        options: [
          "All severities",
          "Low and above",
          "Medium and above",
          "High and above",
          "Critical only"
        ]
      },
      {
        name: "vulnerability_category",
        label: "Vulnerability category",
        options: [
          "All applicable",
          "Input and injection",
          "Authentication and access control",
          "Secrets and cryptography",
          "Data exposure and logging",
          "Resources and concurrency",
          "Configuration and dependencies"
        ]
      }
    ],

    metrics: [
      {
        name: "vulnerabilities",
        label: "Vulnerability report",
        focus: "Visible vulnerability categories and their supporting source-code evidence",
        checks: [
          {
            id: "input_injection_safety",
            title: "Input and injection safety",
            weight: 1,
            focus:
              "Check visible input paths, parsing, validation, escaping, and dangerous source-to-sink flows"
          },
          {
            id: "authentication_access_control",
            title: "Authentication and access control",
            weight: 1,
            focus:
              "Check visible authentication, authorization, ownership, and permission enforcement"
          },
          {
            id: "secrets_data_exposure",
            title: "Secrets and data exposure",
            weight: 1,
            focus:
              "Check for visible secrets, unsafe logging, sensitive-data exposure, and insecure cryptographic handling"
          },
          {
            id: "resource_configuration_safety",
            title: "Resource and configuration safety",
            weight: 1,
            focus:
              "Check visible resource limits, concurrency behavior, dependency use, and security-sensitive configuration"
          }
        ]
      },
      {
        name: "risk",
        label: "Risk assessment",
        focus: "Exploitability, impact, and visible security-control coverage",
        checks: [
          {
            id: "exploitability",
            title: "Exploitability",
            weight: 1,
            focus:
              "Check whether visible data and control flow make an identified weakness practically reachable"
          },
          {
            id: "security_impact",
            title: "Security impact",
            weight: 1,
            focus:
              "Check the visible confidentiality, integrity, or availability impact of confirmed issues"
          },
          {
            id: "security_control_coverage",
            title: "Security-control coverage",
            weight: 1,
            focus:
              "Check whether visible security controls cover the relevant operations without inventing unavailable context"
          }
        ]
      }
    ],

    prompt_rules: [
      "Use confirmed_issue only when a complete vulnerable path is visible in the supplied code",
      "Use review when caller, configuration, authorization, or runtime context is missing",
      "Before reporting missing validation or authorization, inspect the complete visible function for equivalent guards",
      "Do not recommend validation, expiration checks, authorization, or logging that is already present",
      "Treat unsigned identity or session data as a confirmed issue only when visible code trusts it without integrity verification",
      "Apply the severity threshold only to confirmed vulnerabilities",
      "Never claim that the complete application is secure and never invent a CVSS score",
      "Use each vulnerability action as its concrete remediation or verification step"
    ],

    sources: [
      {
        label: "Primary · OWASP Secure Code Review",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Secure_Code_Review_Cheat_Sheet.html"
      },
      {
        label: "Alt · CWE",
        url: "https://cwe.mitre.org/"
      },
      {
        label: "Alt · CVSS v4.0",
        url: "https://www.first.org/cvss/v4.0/specification-document"
      }
    ]
  },

  performance: {
    report_title: "Performance assessment",
    issue_status: "needs_work",

    parameters: [
      {
        name: "priority",
        label: "Performance priority",
        options: [
          "Balanced",
          "Response time",
          "CPU usage",
          "Memory usage",
          "I/O and network",
          "Scalability and capacity"
        ]
      },
      {
        name: "algorithm_focus",
        label: "Algorithm focus",
        options: [
          "All applicable",
          "Algorithms and complexity",
          "Loops and allocations",
          "Data access and I/O",
          "Async and concurrency",
          "Rendering and UI work"
        ]
      },
      {
        name: "resource_constraint",
        label: "Resource constraint",
        options: [
          "General constraints",
          "Latency sensitive",
          "CPU constrained",
          "Low memory",
          "Limited I/O or network",
          "High throughput"
        ]
      }
    ],

    metrics: [
      {
        name: "bottlenecks",
        label: "Bottleneck analysis",
        focus: "Visible operations that can create unnecessary processing or I/O cost",
        checks: [
          {
            id: "algorithmic_efficiency",
            title: "Algorithmic efficiency",
            weight: 1,
            focus:
              "Check visible algorithms, scans, searches, sorting, and nested iteration for avoidable cost"
          },
          {
            id: "repeated_work_allocations",
            title: "Repeated work and allocations",
            weight: 1,
            focus:
              "Check for repeated calculations, repeated transformations, and avoidable allocations"
          },
          {
            id: "io_blocking_operations",
            title: "I/O and blocking operations",
            weight: 1,
            focus:
              "Check visible file, network, database, rendering, and blocking operations"
          }
        ]
      },
      {
        name: "impact",
        label: "Performance impact",
        focus: "Visible time, memory, resource, and scalability impact",
        checks: [
          {
            id: "time_complexity_impact",
            title: "Time-complexity impact",
            weight: 1,
            focus:
              "Assess the supported time-complexity impact without inventing runtime measurements"
          },
          {
            id: "memory_resource_impact",
            title: "Memory and resource impact",
            weight: 1,
            focus:
              "Assess visible memory, allocation, connection, handle, or resource-lifetime impact"
          },
          {
            id: "scalability_impact",
            title: "Scalability impact",
            weight: 1,
            focus:
              "Assess how visible work grows with input size, users, requests, or data volume"
          }
        ]
      }
    ],

    prompt_rules: [
      "Separate static estimates from measured runtime performance",
      "Never invent latency, throughput, CPU, memory, or benchmark measurements",
      "Recommend an optimization only when visible evidence supports a plausible benefit",
      "Use each bottleneck or impact action as the smallest supported optimization",
      "Inspect every visible loop and repeated full-data scan, then prioritize the operation with the greatest algorithmic growth",
    ],

    sources: [
      {
        label: "Primary · OMG ASCQM 1.1",
        url: "https://www.omg.org/spec/ASCQM/1.1/PDF"
      },
      {
        label: "Alt · ISO/IEC 25010",
        url: "https://www.iso.org/standard/78176.html"
      },
      {
        label: "Alt · ISO/IEC 25023",
        url: "https://www.iso.org/standard/35747.html"
      }
    ]
  },

  maintainability: {
    report_title: "Maintainability assessment",
    issue_status: "needs_work",

    parameters: [
      {
        name: "complexity_tolerance",
        label: "Complexity tolerance",
        options: ["Low", "Moderate", "High"]
      },
      {
        name: "naming_convention",
        label: "Naming conventions",
        options: NAMING_CONVENTION_OPTIONS
      },
      {
        name: "dependency_depth",
        label: "Dependency analysis",
        options: [
          "Direct dependencies",
          "Direct and transitive",
          "Full module graph"
        ]
      },
      {
        name: "debt_assessment",
        label: "Technical debt assessment",
        options: [
          "Balanced assessment",
          "Quick priority only",
          "Detailed impact and effort"
        ]
      }
    ],

    metrics: [
      {
        name: "structure",
        label: "Code structure",
        focus: "Responsibility boundaries, cohesion, and visible organization",
        checks: [
          {
            id: "responsibility_boundaries",
            title: "Responsibility boundaries",
            weight: 1,
            focus:
              "Check whether modules, classes, and functions have focused responsibilities"
          },
          {
            id: "cohesion_organization",
            title: "Cohesion and organization",
            weight: 1,
            focus:
              "Check whether related logic is grouped clearly and unrelated logic is separated"
          }
        ]
      },
      {
        name: "naming",
        label: "Naming",
        focus: "Identifier clarity and naming consistency",
        checks: [
          {
            id: "identifier_clarity",
            title: "Identifier clarity",
            weight: 1,
            focus:
              "Check whether visible identifiers clearly communicate their purpose"
          },
          {
            id: "naming_consistency",
            title: "Naming consistency",
            weight: 1,
            focus:
              "Check visible identifiers against the selected naming convention and surrounding style"
          }
        ]
      },
      {
        name: "complexity",
        label: "Change complexity",
        focus: "Logic that increases the cost or risk of future changes",
        checks: [
          {
            id: "change_complexity",
            title: "Change complexity",
            weight: 1,
            focus:
              "Check whether modifying visible behavior requires changes across too many branches or responsibilities"
          },
          {
            id: "decision_scattering",
            title: "Decision scattering",
            weight: 1,
            focus:
              "Check whether related rules and decisions are duplicated or scattered across the code"
          }
        ]
      },
      {
        name: "dependencies",
        label: "Dependencies",
        focus: "Visible dependency necessity, coupling, and direction",
        checks: [
          {
            id: "dependency_necessity",
            title: "Dependency necessity",
            weight: 1,
            focus:
              "Check whether visible imports and dependencies are necessary and directly used"
          },
          {
            id: "coupling_direction",
            title: "Coupling and direction",
            weight: 1,
            focus:
              "Check visible coupling and dependency direction within the selected analysis depth"
          }
        ]
      },
      {
        name: "technical_debt",
        label: "Technical debt",
        focus: "Duplication, dead code, workarounds, and visible refactoring debt",
        checks: [
          {
            id: "duplication_dead_code",
            title: "Duplication and dead code",
            weight: 1,
            focus:
              "Check for duplicated logic, unused paths, and unreachable or obsolete code"
          },
          {
            id: "workarounds_refactoring_debt",
            title: "Workarounds and refactoring debt",
            weight: 1,
            focus:
              "Check for temporary workarounds, deferred maintenance, and unnecessarily fragile patterns"
          }
        ]
      }
    ],

    prompt_rules: [
      "Apply the selected complexity tolerance when deciding whether complexity requires work",
      "Do not infer dependencies that are not visible in the supplied code",
      "Use review only when the selected dependency depth genuinely requires unavailable project files; do not request project-level context when Direct dependencies can be assessed from the visible imports",
      "Before passing code structure, verify that the class does not combine unrelated responsibilities",
      "Do not call checks redundant unless two visible checks enforce the same condition",
      "Do not repeat the same finding in complexity and technical debt",
      "Prefer the smallest useful refactor and do not recommend unnecessary abstractions",
      "Use action as the smallest concrete refactoring that addresses the reported maintainability problem"
    ],

    sources: [
      {
        label: "Primary · OMG ASCQM 1.1",
        url: "https://www.omg.org/spec/ASCQM/1.1/PDF"
      },
      {
        label: "Alt · ISO/IEC 25010",
        url: "https://www.iso.org/standard/78176.html"
      },
      {
        label: "Alt · ISO/IEC 25023",
        url: "https://www.iso.org/standard/35747.html"
      }
    ]
  }
}

export const ANALYSIS_TYPES = Object.keys(ANALYSIS_CONFIG) as Array<keyof typeof ANALYSIS_CONFIG>

export type AnalysisTypeName = keyof typeof ANALYSIS_CONFIG

export type AnalysisConfig = (typeof ANALYSIS_CONFIG)[AnalysisTypeName]

// Prompt schemas and post-processing share the same configured status rules
export const getAllowedStatuses = (analysisType: AnalysisTypeName): AnalysisStatus[] => [
  "pass",
  ANALYSIS_CONFIG[analysisType].issue_status as AnalysisStatus,
  "review",
  "not_applicable"
]


// ********** AI Settings **********

export type AISettingsState = {
  temperature: number,
  tokens: number,
  top_p: number
}

export type AISettingsProps = {
  aiSettings: AISettingsState
  setAISettings: Dispatch<SetStateAction<AISettingsState>>
  onTokensCustomized: () => void
}

export type ApiErrorDetails = {
  code: string
  message: string
  action: string
}

export type ApiErrorMessageProps = {
  error: ApiErrorDetails
}

// ********** Generate Analysis **********

// Generation settings use the normalized source-of-truth field names
export type GenerationParameters = {
  temperature: number
  max_tokens: number
  top_p: number
}


// Normalized input is complete before prompt generation begins
export type NormalizedAnalysisInput = {
  analysis_type: AnalysisTypeName
  code: {
    content: string
    language: string
    line_count: number
    file_name: string
  }
  parameters: Record<string, string>
  generation_params: GenerationParameters
}



// ********** Processed analysis and report **********

export type DashboardTone = "good" | "warn" | "bad"

export type DashboardCard = {
  title: string
  value: string
  description: string
  details?: string | null
  tone: DashboardTone
}

export type AnalysisCheck = {
  audit_id: string
  title: string
  weight: number
  is_other_relevant: boolean
  status: AnalysisStatus
  severity: AnalysisSeverity
  code_section: string
  line_start: number | null
  line_end: number | null
  explanation: string
  action: string | null
}

export type ProcessedAnalysis = {
  analysis_type: AnalysisTypeName
  summary: string
  code_purpose: string
  metrics: Record<string, AnalysisCheck[]>
}

export type AIResponseMeta = {
  provider: "Ollama" | "OpenAI"
  model: string
  responseTimeMs: number
  lineCount: number
}

export type PostProcessResult = {
  rawAnalysis: unknown
  analysis: ProcessedAnalysis | null
  rerunRecommended: boolean
  reliabilityIssue: ApiErrorDetails | null
  dashboard: DashboardCard[]
}

export type ReportScore = {
  percentage: number
  tone: "bad" | "warn" | "good" | "neutral"
  passed: number
  failed: number
  manual: number
  notApplicable: number
  scored: number
  total: number
}

export type FormattedAnalysisCheck = AnalysisCheck & {
  language: string
  code_excerpt: string
  excerpt_line_count: number
  is_long_excerpt: boolean
}

export type ReportMetric = {
  name: string
  label: string
  focus: string
  checks: FormattedAnalysisCheck[]
  score: ReportScore
}

export type ReportData = {
  analysisType: AnalysisTypeName
  title: string
  summary: string
  codePurpose: string
  codeMetadata: {
    fileName: string
    language: string
    lineCount: number
  }
  score: ReportScore
  parameters: Array<{ label: string; value: string }>
  references: Array<{ label: string; url: string }>
  metrics: ReportMetric[]
}



// ********** Analysis flow component props **********

export type AnalysisFlowActions = {
  analysisError: ApiErrorDetails | null
  isAnalyzing: boolean
  onRunAnalysis: (input: NormalizedAnalysisInput) => Promise<PostProcessResult>
  onAnalysisStart: () => void
  onAnalysisComplete: (result: PostProcessResult) => void
}

export type DevFlowProps = AnalysisFlowActions & {
  normalizedInput: NormalizedAnalysisInput | undefined
  analysisPrompt: string | undefined
  aiAnalysisResponse: PostProcessResult | undefined
}
