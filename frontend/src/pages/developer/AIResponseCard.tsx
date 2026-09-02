type AIResponseCardProps = {
    aiAnalysisResponse: unknown
}

export const AIResponseCard = ({ aiAnalysisResponse }: AIResponseCardProps) => {
    const response = typeof aiAnalysisResponse === 'string'
    ? aiAnalysisResponse
    : JSON.stringify(aiAnalysisResponse, null, 2)

    return (
        <article className="dev-stage dev-stage--wide response-contract">
            <div className="stage-head">
                <strong>AI Response</strong>
            </div>
            <pre><code>{response}</code></pre>
        </article>
    )
}
