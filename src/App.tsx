import { Header } from "./components/Header"
import { Flow } from "./components/Flow"
import { CodeInput } from "./pages/input/CodeInput"
import { AnalysisType } from "./pages/input/AnalysisType"
import { AnalysisParameters } from "./pages/input/AnalysisParameters"
import { AISettings } from "./pages/input/AISettings"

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
      title: "Processing dashboard",
      description: "Normalized input, prompt, post-processing, rerun blockers"
    }
  }

  return (
    <div className="app">
      <Header />
      <Flow {...summaries.input}>
        <CodeInput />
        <AnalysisType />
        <AnalysisParameters />
        <AISettings />
      </Flow>
      <Flow {...summaries.report}> </Flow>
      <Flow {...summaries.developer}> </Flow>
    </div>
  )
}

export default App
