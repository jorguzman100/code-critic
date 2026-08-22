import type { ChangeEvent, Dispatch, MouseEvent, ReactNode, SetStateAction } from "react"
import type { supportedLanguages } from "./pages/input/languageDetect"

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

export type DetectableLanguage =
    (typeof supportedLanguages)[number];

export type SupportedLanguage =
    | DetectableLanguage
    | "unknown";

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

export const PARAMETER_FIELDS: Record<AnalysisTypeName, ParameterField[]> = {
    quality: [
        { name: 'strictness', label: 'Strictness', options: ['High', 'Medium', 'Low'] },
        { name: 'naming', label: 'Naming conventions', options: ['camelCase', 'snake_case', 'PascalCase'] },
        { name: 'structure', label: 'Structure', options: ['Functional modules', 'Class-based modules', 'Framework components'] }
    ],
    security: [
        { name: 'framework', label: 'Security framework', options: ['OWASP ASVS', 'OWASP Top 10', 'CWE'] },
        { name: 'severity', label: 'Severity threshold', options: ['Critial only', 'High and above', 'Medium and above'] },
        { name: 'category', label: 'Vulnerability category', options: ['Input validation', 'Authentication', 'Data exposure'] }
    ],
    performance: [
        { name: 'priority', label: 'Performance priority', options: ['Runtime speed', 'Memory usage', 'Network cost'] },
        { name: 'focus', label: 'Algorithm focus', options: ['Loops and data access', 'Async behaviour', 'Rendering work'] },
        { name: 'resourceConstraint', label: 'Resource constraint', options: ['No constraint', 'Limited memory', 'Limited network'] }
    ],
    maintainability: [
        { name: 'complexity', label: 'Complexity tolerance', options: ['Low', 'Moderate', 'High'] },
        { name: 'dependencies', label: 'Dependency analysis', options: ['Direct dependencies', 'Direct and transitive', 'Full module graph'] },
        { name: 'debt', label: 'Technical debt assessment', options: ['Refactor priority', 'Change risk', 'Future cost'] },
        { name: 'naming', label: 'Naming conventions', options: ['Language conventions', 'Project conventions', 'Custom conventions'] }
    ]
}
