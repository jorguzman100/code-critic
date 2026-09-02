import { useState } from "react"
import { Header } from "./components/Header"
import { Flow } from "./components/Flow"
import { InputFlow } from "./pages/input/InputFlow"
import { Report } from "./pages/report/Report"
import { DevFlow } from "./pages/developer/DevFlow"
import {
  SUMMARIES,
  type ApiErrorDetails,
  type FlowName,
  type NormalizedAnalysisInput,
  type PostProcessResult
} from "./types"
import { generateAnalysis, getApiErrorDetails } from "./pages/input/ai"
import { postProcessAnalysis } from "./pages/developer/postProcessAnalysis"

function App() {

  const [openFlows, setOpenFlows] = useState({
    input: false,
    report: false,
    developer: false
  })
  const [normalizedInput, setNormalizedInput] = useState<NormalizedAnalysisInput>()
  const [analysisPrompt, setAnalysisPrompt] = useState<string>()
  const [aiAnalysisResponse, setAIAnalysisResponse] = useState<PostProcessResult>()
  const [analysisError, setAnalysisError] = useState<ApiErrorDetails | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const setFlowOpen = (flowName: FlowName, open: boolean) => {
    setOpenFlows(prev => ({
      ...prev,
      [flowName]: open
    }))
  }

  // Clear the previous result and return to the input flow
  const handleAnalysisStart = () => {
    setNormalizedInput(undefined)
    setAnalysisPrompt(undefined)
    setAIAnalysisResponse(undefined)
    setAnalysisError(null)

    setOpenFlows({
      input: true,
      report: false,
      developer: false
    })
  }

  // Open the flows needed to review the completed analysis
  const handleAnalysisComplete = (result: PostProcessResult) => {
    setOpenFlows({
      input: result.rerunRecommended,
      report: Boolean(result.analysis),
      developer: result.rerunRecommended
    })
  }

  // Analysis request flow for the first run and re-runs
  const handleRunAnalysis = async (
    input: NormalizedAnalysisInput
  ): Promise<PostProcessResult> => {
    setIsAnalyzing(true)
    setNormalizedInput(input)
    setAnalysisError(null)

    try {
      const startedAt = performance.now()
      const response = await generateAnalysis(input, setAnalysisPrompt)
      const responseTimeMs = Math.round(performance.now() - startedAt)

      // Parse, validate, and clean the AI response before showing the report
      const result = postProcessAnalysis(
        response.content,
        input.analysis_type,
        {
          provider: response.provider,
          model: response.model,
          responseTimeMs,
          lineCount: input.code.line_count
        }
      )

      setAIAnalysisResponse(result)

      return result
    } catch (error) {
      setAnalysisError(getApiErrorDetails(error))

      // Keep the error available to the input and developer flows
      throw error
    } finally {
      // Re-enable both run buttons
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="app">
      <Header />

      <Flow
        {...SUMMARIES.input}
        open={openFlows.input}
        onToggle={open => setFlowOpen('input', open)}
      >
        <InputFlow
          analysisError={analysisError}
          isAnalyzing={isAnalyzing}
          onRunAnalysis={handleRunAnalysis}
          onAnalysisStart={handleAnalysisStart}
          onAnalysisComplete={handleAnalysisComplete}
        />
      </Flow>

      <Flow
        {...SUMMARIES.report}
        open={openFlows.report}
        onToggle={open => setFlowOpen('report', open)}
      >
        <Report
          normalizedInput={normalizedInput}
          aiAnalysisResponse={aiAnalysisResponse?.analysis}
          postProcessingIssue={aiAnalysisResponse?.reliabilityIssue ?? null}
        />
      </Flow>

      <Flow
        {...SUMMARIES.developer}
        open={openFlows.developer}
        onToggle={open => setFlowOpen('developer', open)}
      >
        <DevFlow
          analysisError={analysisError}
          isAnalyzing={isAnalyzing}
          normalizedInput={normalizedInput}
          analysisPrompt={analysisPrompt}
          aiAnalysisResponse={aiAnalysisResponse}
          onRunAnalysis={handleRunAnalysis}
          onAnalysisStart={handleAnalysisStart}
          onAnalysisComplete={handleAnalysisComplete}
        />
      </Flow>
    </div>
  )
}

export default App
