import { DevCard } from "./DevCard"
import type { NormalizedAnalysisInput } from "../../types"

type DevCardsProps = {
    normalizedInput: NormalizedAnalysisInput | undefined
    analysisPrompt: string | undefined
}

export const DevCards = ({ normalizedInput, analysisPrompt }: DevCardsProps) => {
    return (
        <section
            className="analysis-contract"
        >
            {normalizedInput && <DevCard title='Normalized input' normalizedInput={normalizedInput} />}
            {analysisPrompt && <DevCard title='Injected prompt template' analysisPrompt={analysisPrompt}/>}
        </section>
    )
}
