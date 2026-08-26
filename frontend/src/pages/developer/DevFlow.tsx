import { AIResponseCard } from "./AIResponseCard"
import { DevCards } from "./DevCards"
import { DevDashboard } from "./DevDashboard"

export const DevFlow = ({ normalizedInput, analysisPrompt, aiAnalysisResponse }) => {
    return (
        <>
            {(normalizedInput || analysisPrompt) && (
                <DevCards normalizedInput={normalizedInput} analysisPrompt={analysisPrompt} />
            )}
            {aiAnalysisResponse && (
                <>
                    <AIResponseCard aiAnalysisResponse={aiAnalysisResponse} />
                    <DevDashboard />
                    <div className="developer-footer">
                        <button className="button button--primary" type="button">Re-run analysis</button>
                    </div>
                </>
            )}
        </>
    )
}