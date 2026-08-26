import type { ChildrenProps, FlowSummaryProps } from "../types"
import { FlowContent } from "./FlowContent"
import { FlowSummary } from "./FlowSummary"

export const Flow = ({ children, open, onToggle, ...summary }: ChildrenProps & FlowSummaryProps) => {

    return (
        <details 
        className="panel flow-section"
        open={open}
        onToggle={e => onToggle(e.currentTarget.open)}
        >
            <FlowSummary {...summary} />
            <FlowContent > {children} </FlowContent>
        </details>
    )
}