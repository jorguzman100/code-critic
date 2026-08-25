import type { ChildrenProps, FlowSummaryProps } from "../types"
import { FlowContent } from "./FlowContent"
import { FlowSummary } from "./FlowSummary"

export const Flow = ({ children, ...summaries }: ChildrenProps & FlowSummaryProps) => {

    return (
        <details className="panel flow-section" aria-label="Analysis setup">
            <FlowSummary {...summaries} />
            <FlowContent > {children} </FlowContent>
        </details>
    )
}