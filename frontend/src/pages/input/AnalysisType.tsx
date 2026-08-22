import { ANALYSIS_TYPES, type AnalysisTypeName, type AnalysisTypeProps } from "../../types"

export const AnalysisType = ({ analysis, setAnalysis }: AnalysisTypeProps) => {

    const handleAnalysisTypeChange = (type: AnalysisTypeName) => {
        setAnalysis({
            type,
            parameters: {}
        })
    }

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
                        <input id={`analysis-${type}`} type="radio" name="analysis-type" value={type} checked={analysis.type === type} onChange={() => handleAnalysisTypeChange(type)} />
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