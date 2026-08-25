export const DevCard = ({title, normalizedInput, analysisPrompt }) => {

    return (
        <article className="dev-stage">
            <div className="stage-head">
                <strong>{title}</strong>
            </div>
            <pre><code>
                {normalizedInput ? JSON.stringify(normalizedInput, null, 2) : analysisPrompt}
                </code></pre>
        </article>
    )
}