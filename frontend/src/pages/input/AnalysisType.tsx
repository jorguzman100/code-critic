import { ANALYSIS_TYPES, type AnalysisState, type AnalysisTypeName } from "../../types"

type AnalysisTypeSelectorProps = {
    analysis: AnalysisState
    onTypeChange: (type: AnalysisTypeName) => void
}

export const AnalysisType = ({
    analysis,
    onTypeChange
}: AnalysisTypeSelectorProps) => {

    return (
        <section className="analysis-type-area" aria-labelledby="analysis-type-title">
            <div className="section-title">
                <div>
                    <h2 id="analysis-type-title">Analysis type</h2>
                </div>
            </div>

            <div className="analysis-row" aria-label="Analysis type">
                {ANALYSIS_TYPES.map(type => (
                    <label key={type} className="analysis-option">
                        <input id={`analysis-${type}`} type="radio" name="analysis-type" value={type} checked={analysis.type === type} onChange={() => onTypeChange(type)} />
                        <span className="analysis-option__head">
                            <span className="analysis-icon">{`${type[0].toUpperCase()}`}</span>
                            <strong>{`${type[0].toUpperCase() + type.slice(1)}`}</strong>
                        </span>
                    </label>
                ))}
            </div>

        </section>
    )
}
