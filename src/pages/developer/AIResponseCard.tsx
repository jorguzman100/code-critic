export const AIResponseCard = () => {
    const aiResponse = `
{
  "analysis_type": "quality | security | performance | maintainability",
  "summary": {
    "headline": "short result",
    "explanation": "beginner-friendly summary",
    "confidence": "high | medium | low"
  },
  "metrics": [
    {
      "id": "required metric ID from the selected prompt",
      "label": "beginner-friendly metric name",
      "explanation": "what it measures and what is better",
      "checks": [
        {
          "id": "stable_snake_case_id",
          "label": "beginner-friendly field name",
          "explanation": "what it checks and what is better",
          "status": "pass | needs_work | review | unknown | not_applicable | confirmed_issue",
          "severity": "none | low | medium | high | critical",
          "display_value": "short value shown in the UI",
          "evidence": [
            {
              "line_start": 1,
              "line_end": 7,
              "description": "specific observed evidence"
            }
          ],
          "actions": [
            {
              "priority": "important | recommended | optional",
              "line_start": 1,
              "line_end": 1,
              "description": "specific next action"
            }
          ]
        }
      ]
    }
  ]
}`
    return (
        <article className="dev-stage dev-stage--wide response-contract">
            <div className="stage-head">
                <strong>AI Response</strong>
            </div>
            <pre><code>{aiResponse}</code></pre>
        </article>
    )
}