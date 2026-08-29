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



// ********** Code input **********

export type CodeInputProps = {
  inputCode: CodeInputState
  setInputCode: Dispatch<SetStateAction<CodeInputState>>
  aiSettings: AISettingsState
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
    report_title: "Quality check score",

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
        focus: "Documentation, clarity of expressions and conditions, and unexplained magic values; exclude naming-convention compliance, structural complexity, and code organization"
      },
      {
        name: "complexity",
        label: "Complexity metrics",
        focus: "Branch and loop count, nesting depth, and function or method size; exclude naming, documentation, conventions, and organization"
      },
      {
        name: "best_practices",
        label: "Best-practice checks",
        focus: "Selected naming-convention compliance, selected organization style, error handling, duplication, and language-specific idioms; exclude readability and complexity findings"
      }
    ],

    prompt_rules: [
      "Apply the selected strictness level when deciding which problems are important enough to report",
      "Apply the selected naming convention only where it is valid for the detected language",
      "Evaluate organization against the selected code organization preference"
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
        focus: "Identify the vulnerable operation, source-to-sink path, affected lines, and CWE when justified; do not rate overall risk or repeat remediation details"
      },
      {
        name: "risk",
        label: "Risk assessment",
        focus: "Assess exploitability, visible impact, severity, and uncertainty for the identified vulnerabilities; do not introduce new vulnerabilities or repeat their source-code evidence"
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
        focus: "Identify the exact expensive operation and affected lines, such as repeated scans, nested iteration, repeated I/O, unnecessary allocation, blocking work, or excessive rendering; do not estimate overall impact or repeat optimization details"
      },
      {
        name: "impact",
        label: "Performance impact",
        focus: "Describe algorithmic growth and the affected resource under the selected constraint, using Big-O or qualitative impact only; do not identify new bottlenecks, prescribe optimizations, or invent measurements"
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
        focus: "Module, class, and function organization, cohesion, responsibility boundaries, and separation of concerns; exclude naming, control-flow complexity, dependencies, and refactoring proposals"
      },
      {
        name: "naming",
        label: "Naming",
        focus: "Semantic clarity and consistency of identifiers against the selected naming convention; exclude documentation, organization, and structural complexity"
      },
      {
        name: "complexity",
        label: "Change complexity",
        focus: "Scattered decisions, deeply coupled conditions, excessive change points, and logic that makes future modification risky; exclude naming, module organization, and dependency analysis"
      },
      {
        name: "dependencies",
        label: "Dependencies",
        focus: "Visible imports, coupling, dependency direction, and unavailable dependency context within the selected analysis depth; exclude internal control flow and naming"
      },
      {
        name: "technical_debt",
        label: "Technical debt",
        focus: "Duplicated logic, dead or unreachable code, temporary workarounds, obsolete patterns, and deferred maintenance concerns; exclude findings already assigned to structure, naming, complexity, or dependencies"
      }
    ],

    prompt_rules: [
      "Apply the selected complexity tolerance when deciding whether complexity requires work",
      "Do not infer dependencies that are not visible in the supplied code",
      "Use unknown when the requested dependency depth requires unavailable files",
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

export const ANALYSIS_TYPES = Object.keys(ANALYSIS_CONFIG) as Array<
  keyof typeof ANALYSIS_CONFIG
>

export type AnalysisTypeName = keyof typeof ANALYSIS_CONFIG


// ********** AI Settings **********

export type AISettingsState = {
  temperature: number,
  tokens: number,
  top_p: number
}

export type AISettingsProps = {
  aiSettings: AISettingsState
  setAISettings: Dispatch<SetStateAction<AISettingsState>>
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