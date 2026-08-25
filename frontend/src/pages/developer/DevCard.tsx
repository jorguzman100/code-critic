export const DevCard = ({ normalizedInput }) => {

    return (
        <article className="dev-stage">
            <div className="stage-head">
                <strong>Quality · normalized input</strong>
            </div>
            <pre><code>{JSON.stringify(normalizedInput, null, 2)}</code></pre>
        </article>
    )
}