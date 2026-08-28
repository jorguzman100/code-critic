import type { MouseEvent } from "react"
import { AIResponseCard } from "./AIResponseCard"
import { DevCards } from "./DevCards"
import { DevDashboard } from "./DevDashboard"

export const DevFlow = ({ 
    analysisError,
    normalizedInput, 
    analysisPrompt, 
    aiAnalysisResponse, 
    onRunAnalysis 
}) => {

    const handleReRun = async (e: MouseEvent<HTMLButtonElement>) => {
        const button = e.currentTarget
        let rerunRecommended = true

        button.disabled = true
        button.textContent = 'Re-running...'
        button.setAttribute('aria-busy', 'true')

        try {
            const result = await onRunAnalysis(normalizedInput)
            rerunRecommended = result.rerunRecommended
        } finally {
            button.disabled = !rerunRecommended
            button.textContent = 'Re-run analysis'
            button.removeAttribute('aria-busy')
        }
    }

    return (
        <>
            {(normalizedInput || analysisPrompt) && (
                <DevCards normalizedInput={normalizedInput} analysisPrompt={analysisPrompt} />
            )}
            {aiAnalysisResponse && (
                <>
                    <AIResponseCard aiAnalysisResponse={aiAnalysisResponse.rawAnalysis} />
                    <DevDashboard cards={aiAnalysisResponse.dashboard} />
                    {analysisError && (
                        <p className="analysis-error" role="alert">
                            {analysisError}
                        </p>
                    )}
                    <div className="developer-footer">
                        <button
                            className="button button--primary"
                            type="button"
                            onClick={handleReRun}
                            disabled={!aiAnalysisResponse.rerunRecommended}
                            title={
                                aiAnalysisResponse.rerunRecommended
                                ? 'Run the same normalized input again'
                                : 'The report passed validation'
                            }
                        >
                            Re-run analysis
                        </button>
                    </div>
                </>
            )}
        </>
    )
}