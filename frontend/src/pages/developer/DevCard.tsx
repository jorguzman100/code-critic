import type { NormalizedAnalysisInput } from "../../types"

type DevCardProps = {
    title: string
    normalizedInput?: NormalizedAnalysisInput
    analysisPrompt?: string
}

export const DevCard = ({title, normalizedInput, analysisPrompt }: DevCardProps) => {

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
