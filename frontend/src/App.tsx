import { useState } from "react"
import { Header } from "./components/Header"
import { Flow } from "./components/Flow"
import { InputFlow } from "./pages/input/InputFlow"
import { Report } from "./pages/report/Report"
import { DevFlow } from "./pages/developer/DevFlow"
import { SUMMARIES } from "./types"
import { generateAnalysis, MODEL } from "./pages/input/ollama"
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

  const handleAnalysisComplete = (rerunRecommended) => {
    setOpenFlows({
      input: false,
      report: !rerunRecommended,
      developer: rerunRecommended
    })
  }

  // Coordinate generation and developer post-processing for both run buttons
  const handleRunAnalysis = async input => {
    setNormalizedInput(input)
    setAnalysisError('')

    try {
      const startedAt = performance.now()
      const responseText = await generateAnalysis(input, setAnalysisPrompt)
      const responseTimeMs = Math.round(performance.now() - startedAt)

      const result = postProcessAnalysis(
        responseText,
        input.analysis_type,
        {
          provider: "Ollama",
          model: MODEL,
          responseTimeMs
        }
      )

      setAIAnalysisResponse(result)

      return result
    } catch {
      setAnalysisError('Ollama could not complete the analysis. Make sure Ollama is running and the selected model is installed, then try again.')
      throw new Error('Analysis generation failed')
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
        />
      </Flow>

      <Flow
        {...SUMMARIES.developer}
        open={openFlows.developer}
        onToggle={open => setFlowOpen('developer', open)}
      >
        <DevFlow
          analysisError={analysisError}
          normalizedInput={normalizedInput}
          analysisPrompt={analysisPrompt}
          aiAnalysisResponse={aiAnalysisResponse}
          onRunAnalysis={handleRunAnalysis}
        />
      </Flow>
    </div>
  )
}

export default App
