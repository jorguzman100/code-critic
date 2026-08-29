import { AIResponseCard } from "./AIResponseCard"
import { DevCards } from "./DevCards"
import { DevDashboard } from "./DevDashboard"

export const DevFlow = ({
    analysisError,
    isAnalyzing,
    normalizedInput,
    analysisPrompt,
    aiAnalysisResponse,
    onRunAnalysis,
    onAnalysisStart,
    onAnalysisComplete
}) => {

    const handleReRun = async () => {
        // Clear and collapse Report and Developer before starting
        onAnalysisStart()

        try {
            const result = await onRunAnalysis(normalizedInput)
            onAnalysisComplete(result)
        } catch {
            // App already provides the related user-facing error message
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
                            disabled={
                                isAnalyzing ||
                                !aiAnalysisResponse.rerunRecommended
                            }
                            aria-busy={isAnalyzing}
                            title={
                                isAnalyzing
                                    ? 'An analysis is already in progress'
                                    : aiAnalysisResponse.rerunRecommended
                                        ? 'Run the same normalized input again'
                                        : 'The report passed validation'
                            }
                        >
                            {isAnalyzing ? 'Re-running...' : 'Re-run analysis'}
                        </button>
                    </div>
                </>
            )}
        </>
    )
}