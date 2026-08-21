import type { OverallProps } from "../../types"

export const Overall = ({ type, passed, applicable, percentage }: OverallProps) => {
    const overallResult = 'good' // 'good' | 'warn' | 'bad'
    const analysisType = type[0].toUpperCase() + type.slice(1)
    const complete = 'Complete' // or 'Error'
    const parameter1 = 'Static review'
    const parameter2 = 'Standard strictness'
    const parameter3 = 'High confidence'
    const reference1 = {
        name: 'Primary · Google code review',
        url: 'https://google.github.io/eng-practices/review/reviewer/looking-for.html'
    }
    const reference2 = {
        name: 'Alt · ISO/IEC 5055',
        url: 'https://www.iso.org/standard/80623.html'
    }
    const reference3 = {
        name: 'Alt · ISO/IEC 25010',
        url: 'https://www.iso.org/standard/78176.html'
    }

    return (
        <article className={`overall-card overall-card--${overallResult}`}>
            <span className="overall-score"><strong>{percentage}</strong><small>{passed} / {applicable}</small></span>
            <div className="overall-copy">
                <div className="report-title-row">
                    <div>
                        <strong>{analysisType} check score</strong>
                    </div>
                    <span className="status-pill status-pill--good">{complete}</span>
                </div>
                <div className="report-meta">
                    <span>{parameter1}</span>
                    <span>{parameter2}</span>
                    <span>{parameter3}</span>
                </div>
                <div className="report-references">
                    <a className="reference-primary" href={reference1.url}>{reference1.name}</a>
                    <a href={reference2.url}>{reference2.name}</a>
                    <a href={reference3.url}>{reference3.name}</a>
                </div>
            </div>
        </article>
    )
}