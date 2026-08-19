import type { ChildrenProps } from "../types"

export const FlowContent = ({ children }: ChildrenProps) => {
    return (
        <div className="flow-content">{children}</div>
    )
}