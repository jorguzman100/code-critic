import type { ApiErrorMessageProps } from "../types"

// Display error message, action, and code beside every failed AI request
export const ApiErrorMessage = ({ error }: ApiErrorMessageProps) => {
    return (
        <div className="analysis-error" role="alert">
            <strong>Request could not be completed</strong>
            <span>{error.message}</span>
            <strong>What to do</strong>
            <span>{error.action}</span>
            <small>Error code: {error.code}</small>
        </div>
    )
}
