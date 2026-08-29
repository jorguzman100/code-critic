import { useState } from "react"
import { Header } from "./components/Header"
import { Flow } from "./components/Flow"
import { InputFlow } from "./pages/input/InputFlow"
import { Report } from "./pages/report/Report"
import { DevFlow } from "./pages/developer/DevFlow"
import { SUMMARIES } from "./types"
import { generateAnalysis } from "./pages/input/ai"
import { postProcessAnalysis } from "./pages/developer/postProcessAnalysis"

function App() {

  const [openFlows, setOpenFlows] = useState({
    input: false,
    report: false,
    developer: false
  })
  const [normalizedInput, setNormalizedInput] = useState()
  const [analysisPrompt, setAnalysisPrompt] = useState()
  const [aiAnalysisResponse, setAIAnalysisResponse] = useState()
  const [analysisError, setAnalysisError] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const setFlowOpen = (flowName, open) => {
    setOpenFlows(prev => ({
      ...prev,
      [flowName]: open
    }))
  }

  // Clean the Report & Developer, & display InputCode
  const handleAnalysisStart = () => {
    setNormalizedInput(undefined)
    setAnalysisPrompt(undefined)
    setAIAnalysisResponse(undefined)
    setAnalysisError('')

    setOpenFlows({
      input: true,
      report: false,
      developer: false
    })
  }

  // Show report and open Developer even if review is recommended
  const handleAnalysisComplete = (result) => {
    setOpenFlows({
      // Warnings let the user choose between new inputs and an exact re-run
      input: result.rerunRecommended,
      // Every usable report remains visible
      report: Boolean(result.analysis),
      // Developer explains why re-running was recommended
      developer: result.rerunRecommended
    })
  }

  // Coordinate one shared analysis request for Generate and Re-run
  const handleRunAnalysis = async input => {
    setIsAnalyzing(true)
    setNormalizedInput(input)
    setAnalysisError('')

    try {
      const startedAt = performance.now()
      const response = await generateAnalysis(input, setAnalysisPrompt)
      const responseTimeMs = Math.round(performance.now() - startedAt)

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
    } catch {
      setAnalysisError(
        'The AI service could not complete the analysis. Check that the backend and selected provider are available, then try again.'
      )

      throw new Error('Analysis generation failed')
    } finally {
      // Re-enable both run buttons after success or failure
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
          hasPostProcessingIssues={aiAnalysisResponse?.rerunRecommended ?? false}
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
