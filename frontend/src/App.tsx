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

    setOpenFlows({
      input: true,
      report: false,
      developer: false
    })
  }

  const handleAnalysisComplete = () => {
    setOpenFlows({
      input: false,
      report: true,
      developer: false
    })
  }

  // Coordinate generation and developer post-processing for both run buttons
  const handleRunAnalysis = async input => {
    setNormalizedInput(input)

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
