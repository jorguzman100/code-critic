export const DevCard = () => {
    const normalizedInput = `
{
  "analysis_type": "quality",
  "code": {
    "content": "{{submitted_code}}",
    "language": "javascript",
    "line_count": 128,
    "file_name": "invoice.js",
    "input_method": "paste"
  },
  "parameters": {
    "strictness_level": "standard",
    "naming_conventions": "language_default",
    "code_organization": "existing_project_style"
  },
  "generation_params": {
    "temperature": 0.3,
    "max_tokens": 1500,
    "top_p": 0.9
  }
}`
    return (
        <article className="dev-stage">
            <div className="stage-head">
                <strong>Quality · normalized input</strong>
            </div>
            <pre><code>{normalizedInput}</code></pre>
        </article>
    )
}