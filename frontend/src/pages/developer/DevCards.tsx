import { DevCard } from "./DevCard"

export const DevCards = ({ normalizedInput, analysisPrompt }) => {
    return (
        <section
            className="analysis-contract"
        >
            {normalizedInput && <DevCard title='Normalized input' normalizedInput={normalizedInput} />}
            {analysisPrompt && <DevCard title='Injected prompt template' analysisPrompt={analysisPrompt}/>}
        </section>
    )
}