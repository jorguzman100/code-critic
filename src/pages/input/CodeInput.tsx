import { useState, type ChangeEvent } from "react"
import { validateCodeInput } from "./utils"

export const CodeInput = () => {
    console.log('CodeInput')

    const [inputCode, setInputCode] = useState({
        file: 'No file uploaded',
        language: 'No language detected',
        lines: 0,
        valid: 'Pending',
        code: ''
    })

    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        const code = e.target.value
        const result = validateCodeInput(code)

        setInputCode({
            ...inputCode,
            file: code !== '' ? 'Pasted code' : 'No file uploaded',
            code,
            language: result.language === 'unknown'
                ? 'No language detected'
                : result.language[0].toUpperCase() + result.language.slice(1),
            lines: result.lineCount,
            valid: result.valid ? 'Valid' : result.reason,
        })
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
                    <button type="button">AI Generate</button>
                    <input className="file-input" id="file-upload" type="file" accept=".js,.jsx,.ts,.tsx,.py,.java,.html,.css,.json,.txt" />
                </div>
            </div>

            <label className="code-editor" htmlFor="code-input">
                <span className="code-editor__bar">
                    <strong>{inputCode.file}</strong>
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