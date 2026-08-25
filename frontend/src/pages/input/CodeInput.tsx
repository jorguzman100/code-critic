import { validateCodeInput } from "./languageDetect"
import type { CodeInputEvent, CodeInputProps } from "../../types"
import { generateInputCode } from "./ollama"
import { getLanguageLabel } from "./languages"


export const CodeInput = ({ inputCode, setInputCode, aiSettings }: CodeInputProps) => {
    console.log('Code Input - aiSettings: ', aiSettings)
    const hasCode = inputCode.code.split('\n').length > 1

    const handleChange = async (e: CodeInputEvent) => {
        let selectedFile: File | null = null
        let fileName = 'No file selected'
        let code = ''

        if (e.currentTarget instanceof HTMLTextAreaElement) {
            code = e.currentTarget.value

        } else if (e.currentTarget instanceof HTMLInputElement) {
            selectedFile = e.currentTarget.files?.[0] ?? null
            if (!selectedFile) return
            code = await selectedFile.text()
            fileName = selectedFile.name

        } else if (e.currentTarget instanceof HTMLButtonElement) {
            const button = e.currentTarget
            button.disabled = true
            button.textContent = ''
            button.classList.add('is-generating')
            button.setAttribute('aria-busy', 'true')

            try {
                const rawCode = await generateInputCode(aiSettings)
                code = rawCode.replace(/^`{3,}[^\n]*\r?\n/, "")
                    .replace(/\r?\n`{3,}\s*$/, "")
                    .trim()
                fileName = 'Generated with AI'
            } finally {
                button.disabled = false
                button.textContent = 'AI Generate'
                button.classList.remove('is-generating')
                button.removeAttribute('aria-busy')
            }
        }

        const result = validateCodeInput(code, selectedFile?.name ?? '')

        setInputCode((previous) => ({
            ...previous,
            fileName,
            language: result.language === 'unknown'
                ? 'No language detected'
                : getLanguageLabel(result.language),
            lines: result.lineCount,
            valid: result.valid ? 'Valid' : result.reason,
            code
        }))
    }

    return (
        <section className="code-area" aria-labelledby="input-title">
            <div className="section-title">
                <div>
                    <h2 id="input-title">Code input</h2>
                    <p>100-500 lines</p>
                </div>

                <div className="input-actions" aria-label="Input method">
                    <button className="is-active" type="button">Paste</button>
                    <label htmlFor="file-upload">Upload</label>
                    <input className="file-input" id="file-upload" type="file" onChange={handleChange} />
                    <button type="button" className="ai-generate-button" onClick={handleChange}>AI Generate</button>
                </div>
            </div>

            <label className="code-editor" htmlFor="code-input">
                {hasCode && (
                    <span className="code-editor__bar">
                        <strong>{inputCode.fileName}</strong>
                        <span>{inputCode.language}</span>
                        <span>{inputCode.lines} lines</span>
                        <span
                            className={`tag tag--${inputCode.valid === 'Valid' ? 'ok' : 'warn'}`}>
                            {inputCode.valid}
                        </span>
                    </span>
                )}
                <textarea
                    id="code-input" spellCheck="false" wrap="off"
                    value={inputCode.code}
                    onChange={handleChange} />
            </label>
        </section>
    )
}