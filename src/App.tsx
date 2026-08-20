import { Header } from "./components/Header"
import { Flow } from "./components/Flow"
import { CodeInput } from "./pages/input/CodeInput"
import { AnalysisType } from "./pages/input/AnalysisType"
import { AnalysisParameters } from "./pages/input/AnalysisParameters"
import { AISettings } from "./pages/input/AISettings"
import { FlowFooter } from "./components/FlowFooter"
import { Report } from "./pages/report/Report"
import type { Metrics } from "./types"
import { DevCards } from "./pages/developer/DevCards"
import { AIResponseCard } from "./pages/developer/AIResponseCard"
import { DevDashboard } from "./pages/developer/DevDashboard"

function App() {

  const summaries = {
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

  const footers = {
    input: (
      <div className="setup-footer">
        <button className="button button--primary" type="button">Run</button>
      </div>),
    report: (
      <div className="report-footer">
        <strong>Export selected report</strong>
        <div className="export-actions" aria-label="Export formats">
          <button className="button" type="button">Text</button>
          <button className="button" type="button">Markdown</button>
          <button className="button" type="button">HTML</button>
        </div>
      </div>),
    developer: (
      <div className="developer-footer">
        <button className="button button--primary" type="button">Re-run analysis</button>
      </div>)
  }

  // Static metric data for the report components
  const metric: Metrics = {
    quality: {
      overall_score: {
        passed: 8,
        applicable: 9,
        percentage: 89,
      },
      metric_scores: {
        readability: {
          passed: 2,
          applicable: 3,
          percentage: 67,
        },
        complexity: {
          passed: 3,
          applicable: 3,
          percentage: 100,
        },
        best_practices: {
          passed: 3,
          applicable: 3,
          percentage: 100,
        },
        unscored: {
          review: 0,
          unknown: 0,
          not_applicable: 0,
        },
      },
    },

    security: {
      overall_score: {
        passed: 2,
        applicable: 2,
        percentage: 100,
      },
      metric_scores: {
        vulnerabilities: {
          passed: 2,
          applicable: 2,
          percentage: 100,
        },
        risk_assessment: {
          scored: false,
          rating: "low",
          confidence: "low",
          confirmed_issues: 0,
          review_leads: 1,
          reason:
            "Risk requires likelihood, impact, and runtime or caller context.",
        },
        remediations: {
          scored: false,
          actions: 3,
          reason: "Remediations are actions, not pass-or-fail checks.",
        },
        unscored: {
          review: 3,
          unknown: 1,
          not_applicable: 1,
        },
      },
    },

    performance: {
      overall_score: {
        passed: 6,
        applicable: 6,
        percentage: 100,
      },
      metric_scores: {
        bottlenecks: {
          passed: 2,
          applicable: 2,
          percentage: 100,
        },
        optimizations: {
          passed: 2,
          applicable: 2,
          percentage: 100,
        },
        impact: {
          passed: 2,
          applicable: 2,
          percentage: 100,
        },
        performance_assessment: {
          scored: false,
          rating: "good",
          basis: "static",
          confidence: "high",
        },
        unscored: {
          review: 0,
          unknown: 0,
          not_applicable: 3,
        },
      },
    },

    maintainability: {
      overall_score: {
        passed: 8,
        applicable: 9,
        percentage: 89,
      },
      metric_scores: {
        structure_and_naming: {
          passed: 3,
          applicable: 3,
          percentage: 100,
        },
        complexity_and_dependencies: {
          passed: 3,
          applicable: 3,
          percentage: 100,
        },
        debt_and_refactoring: {
          passed: 2,
          applicable: 3,
          percentage: 67,
        },
        unscored: {
          review: 0,
          unknown: 0,
          not_applicable: 0,
        },
      },
    },
  };

  return (
    <div className="app">
      <Header />
      <Flow {...summaries.input}>
        <CodeInput />
        <AnalysisType />
        <AnalysisParameters />
        <AISettings />
        <FlowFooter>{footers.input}</FlowFooter>
      </Flow>
      <Flow {...summaries.report}>
        <Report type="quality" {...metric.quality} />
        <Report type="security" {...metric.security} />
        <Report type="performance" {...metric.performance} />
        <Report type="maintainability" {...metric.maintainability} />
        <FlowFooter>{footers.report}</FlowFooter>
      </Flow>
      <Flow {...summaries.developer}>
        <DevCards />
        <AIResponseCard />
        <DevDashboard />
        <FlowFooter>{footers.developer}</FlowFooter>
      </Flow>
    </div>
  )
}

export default App
