import type { ChangeEvent, Dispatch, MouseEvent, ReactNode, SetStateAction } from "react"

import type { SupportedLanguage } from "./pages/input/languages"

export type ChildrenProps = {
  children: ReactNode
}

export type FlowSummaryProps = {
  eyebrow: string
  title: string
  description: string
}

export type AnalysisName = keyof Metrics

export type MetricScores = Metrics[AnalysisName]['metric_scores']

export type ReportProps = {
  type: AnalysisName
  overall_score: Score
  metric_scores: MetricScores
}

export type OverallProps = Score & {
  type: AnalysisName
}

export type Score = {
  passed: number;
  applicable: number;
  percentage: number;
};

export type Unscored = {
  review: number;
  unknown: number;
  not_applicable: number;
};

export type Metrics = {
  quality: {
    overall_score: Score;
    metric_scores: {
      readability: Score;
      complexity: Score;
      best_practices: Score;
      unscored: Unscored;
    };
  };

  security: {
    overall_score: Score;
    metric_scores: {
      vulnerabilities: Score;
      risk_assessment: {
        scored: false;
        rating: string;
        confidence: string;
        confirmed_issues: number;
        review_leads: number;
        reason: string;
      };
      remediations: {
        scored: false;
        actions: number;
        reason: string;
      };
      unscored: Unscored;
    };
  };

  performance: {
    overall_score: Score;
    metric_scores: {
      bottlenecks: Score;
      optimizations: Score;
      impact: Score;
      performance_assessment: {
        scored: false;
        rating: string;
        basis: string;
        confidence: string;
      };
      unscored: Unscored;
    };
  };

  maintainability: {
    overall_score: Score;
    metric_scores: {
      structure_and_naming: Score;
      complexity_and_dependencies: Score;
      debt_and_refactoring: Score;
      unscored: Unscored;
    };
  };
};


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

export const ANALYSIS_TYPES = [
  'quality',
  'security',
  'performance',
  'maintainability',
] as const

export type AnalysisTypeName = (typeof ANALYSIS_TYPES)[number]

export type AnalysisState = {
  type: AnalysisTypeName
  parameters: Record<string, string>
}

export type ParameterField = {
  name: string
  label: string
  options: string[]
}

export const NAMING_CONVENTION_OPTIONS = ['Language default', 'Existing code style', 'camelCase', 'PascalCase', 'snake_case', 'kebab-case']

export const PARAMETER_FIELDS: Record<AnalysisTypeName, ParameterField[]> = {
  quality: [
    { name: 'strictness', label: 'Strictness', options: ['High', 'Medium', 'Low'] },
    { name: 'naming_convention', label: 'Naming conventions', options: NAMING_CONVENTION_OPTIONS },
    { name: 'code_organization', label: 'Code organization', options: ['Existing code style', 'Functional modules', 'Classes and objects', 'Framework components', 'Procedural or script structure'] }
  ],
  security: [
    { name: 'framework', label: 'Security framework', options: ['OWASP Secure Code Review', 'OWASP ASVS', 'OWASP Top 10 + CWE', 'CWE'] },
    { name: 'severity', label: 'Severity threshold', options: ['All severities', 'Low and above', 'Medium and above', 'High and above', 'Critical only'] },
    { name: 'category', label: 'Vulnerability category', options: ['All applicable', 'Input and injection', 'Authentication and access control', 'Secrets and cryptography', 'Data exposure and logging', 'Resources and concurrency', 'Configuration and dependencies'] },
  ],
  performance: [
    { name: 'priority', label: 'Performance priority', options: [ 'Balanced', 'Response time', 'CPU usage', 'Memory usage', 'I/O and network', 'Scalability and capacity'] },
    { name: 'focus', label: 'Algorithm focus', options: ['All applicable', 'Algorithms and complexity', 'Loops and allocations', 'Data access and I/O', 'Async and concurrency', 'Rendering and UI work'] },
    { name: 'resourceConstraint', label: 'Resource constraint', options: ['General constraints', 'Latency sensitive', 'CPU constrained', 'Low memory', 'Limited I/O or network', 'High throughput'] }
  ],
  maintainability: [
    { name: 'complexity', label: 'Complexity tolerance', options: ['Low', 'Moderate', 'High'] },
    { name: 'naming_convention', label: 'Naming conventions', options: NAMING_CONVENTION_OPTIONS },
    { name: 'dependencies', label: 'Dependency analysis', options: ['Direct dependencies', 'Direct and transitive', 'Full module graph'] },
    { name: 'debt', label: 'Technical debt assessment', options: ['Balanced assessment', 'Quick priority only', 'Detailed impact and effort'] },
  ]
}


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