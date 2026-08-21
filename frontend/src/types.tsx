import type { ChangeEvent, MouseEvent, ReactNode } from "react"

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


// ********** input **********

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

export type OllamaInputCodeResponse =
  {
    case: string
    case_description: string
    language: string
    file_name: string
    code: string[]
  }
