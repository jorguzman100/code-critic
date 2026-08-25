export const AIResponseCard = ({ aiAnalysisResponse }) => {

    return (
        <article className="dev-stage dev-stage--wide response-contract">
            <div className="stage-head">
                <strong>AI Response</strong>
            </div>
            <pre><code>{JSON.stringify(aiAnalysisResponse, null, 2)}</code></pre>
        </article>
    )
}