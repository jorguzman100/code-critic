import { useState } from "react"

import { validateCodeInput } from "./utils"
import type { CodeInputEvent, CodeInputState } from "../../types"
import { askOllamaInputCode } from "./ollama"


export const CodeInput = () => {
    console.log('CodeInput')

    const [inputCode, setInputCode] = useState<CodeInputState>({
        fileName: 'No file selected',
        language: 'No language detected',
        lines: 0,
        valid: 'Pending',
        code: ''
    })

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
            button.textContent = 'Generating...'
            button.classList.add('is-generating')
            button.setAttribute('aria-busy', 'true')

            try {
                code = await askOllamaInputCode()
                fileName = 'Generated with AI'
            } finally {
                button.disabled = false
                button.textContent = 'AI Generate'
                button.classList.remove('is-generating')
                button.removeAttribute('aria-busy')
            }

            console.log(code)
        }

        const result = validateCodeInput(code, selectedFile?.name ?? '')

        setInputCode((previous) => ({
            ...previous,
            fileName,
            language: result.language === 'unknown'
                ? 'No language detected'
                : result.language[0].toUpperCase() + result.language.slice(1),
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
                    <input className="file-input" id="file-upload" type="file" accept=".js,.jsx,.ts,.tsx,.py,.java,.html,.css,.json,.txt" onChange={handleChange} />
                    <button type="button" className="ai-generate-button" onClick={handleChange}>AI Generate</button>
                </div>
            </div>

            <label className="code-editor" htmlFor="code-input">
                <span className="code-editor__bar">
                    <strong>{inputCode.fileName}</strong>
                    <span>{inputCode.language}</span>
                    <span>{inputCode.lines} lines</span>
                    <span
                        className={`tag tag--${inputCode.valid === 'Valid' ? 'ok' : 'warn'}`}>
                        {inputCode.valid}
                    </span>
                </span>
                <textarea id="code-input" spellCheck="false" wrap="off" value={inputCode.code} onChange={handleChange} />
            </label>
        </section>
    )
}