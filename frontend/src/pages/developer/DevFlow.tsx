import { AIResponseCard } from "./AIResponseCard"
import { DevCards } from "./DevCards"
import { DevDashboard } from "./DevDashboard"

export const DevFlow = ({ normalizedInput, aiAnalysisResponse }) => {
    return (
        <>
            <DevCards normalizedInput={normalizedInput} />
            <AIResponseCard aiAnalysisResponse={aiAnalysisResponse} />
            <DevDashboard />
            <div className="developer-footer">
                <button className="button button--primary" type="button">Re-run analysis</button>
            </div>
        </>
    )
}