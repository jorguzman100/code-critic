import type { FlowSummaryProps } from "../types"

export const FlowSummary = ({ eyebrow, title, description }: FlowSummaryProps) => {
    return (
        <summary className="flow-summary">
            <span className="flow-summary__main">
                <span className="eyebrow">{eyebrow}</span>
                <strong>{title}</strong>
                <small>{description}</small>
            </span>

        </summary>
    )
}