import type { MouseEvent } from "react"
import type { AnalysisTypeName, AnalysisTypeProps, ParameterField } from "../../types"

const PARAMETER_FIELDS: Record<AnalysisTypeName, ParameterField[]> = {
    quality: [
        { name: 'strictness', label: 'Strictness', options: ['High', 'Medium', 'Low'] },
        { name: 'naming', label: 'Naming conventions', options: ['camelCase', 'snake_case', 'PascalCase'] },
        { name: 'structure', label: 'Structure', options: ['Functional modules', 'Class-based modules', 'Framework components'] }
    ],
    security: [
        { name: 'framework', label: 'Security framework', options: ['OWASP ASVS', 'OWASP Top 10', 'CWE'] },
        { name: 'severity', label: 'Severity threshold', options: ['Critial only', 'High and above', 'Medium and above'] },
        { name: 'category', label: 'Vulnerability category', options: ['Input validation', 'Authentication', 'Data exposure'] }
    ],
    performance: [
        { name: 'priority', label: 'Performance priority', options: ['Runtime speed', 'Memory usage', 'Network cost'] },
        { name: 'focus', label: 'Algorithm focus', options: ['Loops and data access', 'Async behaviour', 'Rendering work'] },
        { name: 'resourceConstraint', label: 'Resource constraint', options: ['No constraint', 'Limited memory', 'Limited network'] }
    ],
    maintainability: [
        { name: 'complexity', label: 'Complexity tolerance', options: ['Low', 'Moderate', 'High'] },
        { name: 'dependencies', label: 'Dependency analysis', options: ['Direct dependencies', 'Direct and transitive', 'Full module graph'] },
        { name: 'debt', label: 'Technical debt assessment', options: ['Refactor priority', 'Change risk', 'Future cost'] }
    ]
}

export const AnalysisParameters = ({ analysis, setAnalysis }: AnalysisTypeProps) => {

    const fields = PARAMETER_FIELDS[analysis.type]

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