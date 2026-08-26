import { useState } from "react"
import { Header } from "./components/Header"
import { Flow } from "./components/Flow"
import { InputFlow } from "./pages/input/InputFlow"
import { Report } from "./pages/report/Report"
import { DevFlow } from "./pages/developer/DevFlow"
import { SUMMARIES } from "./types"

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

  return (
    <div className="app">
      <Header />

      <Flow
        {...SUMMARIES.input}
        open={openFlows.input}
        onToggle={open => setFlowOpen('input', open)}
      >
        <InputFlow
          setNormalizedInput={setNormalizedInput}
          setAnalysisPrompt={setAnalysisPrompt}
          setAIAnalysisResponse={setAIAnalysisResponse}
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
          aiAnalysisResponse={aiAnalysisResponse}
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
        />
      </Flow>
    </div>
  )
}

export default App
