import type { MouseEvent } from "react"
import { ANALYSIS_CONFIG, type AnalysisTypeProps } from "../../types"


export const AnalysisParameters = ({ analysis, setAnalysis }: AnalysisTypeProps) => {

    const fields = ANALYSIS_CONFIG[analysis.type].parameters

    const handleParameterChange = (name: string, value: string, e: MouseEvent<HTMLButtonElement>) => {
        setAnalysis(prev => ({
            ...prev,
            parameters: {
                ...prev.parameters,
                [name]: value
            }
        }))

        const menu = e.currentTarget.closest('details')
        if (menu instanceof HTMLDetailsElement) menu.open = false
    }

    return (
        <section className="parameter-area" aria-labelledby="parameter-title">
            <div className="section-title">
                <div>
                    <h2 id="parameter-title">Parameters</h2>
                </div>
            </div>

            <div className="analysis-forms" aria-label="Analysis-specific parameters">
                <div className={`parameter-card analysis-form analysis-form--${analysis.type}`}>
                    <h3>{analysis.type[0].toUpperCase() + analysis.type.slice(1)}</h3>
                    <div className="settings-grid">
                        {fields.map(field => (
                            <div key={field.name} className="select-field">
                                <span>{field.label}</span>

                                <details className="select-menu">
                                    <summary className={analysis.parameters[field.name] ? undefined : 'is-placeholder'}>
                                        {analysis.parameters[field.name] ?? 'Choose...'}
                                    </summary>

                                    <div className="select-menu__options">
                                        {field.options.map(option => (
                                            <button
                                                type="button"
                                                key={option}
                                                onClick={(e) => handleParameterChange(field.name, option, e)}
                                            >{option}</button>
                                        ))}
                                    </div>
                                </details>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

        </section >
    )
}