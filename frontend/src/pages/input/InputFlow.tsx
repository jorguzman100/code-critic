import { useState } from "react"
import { PARAMETER_FIELDS, type AnalysisState, type CodeInputState } from "../../types"
import { CodeInput } from "./CodeInput"
import { AnalysisType } from "./AnalysisType"
import { AnalysisParameters } from "./AnalysisParameters"
import { AISettings } from "./AISettings"


export const InputFlow = () => {

    const [inputCode, setInputCode] = useState<CodeInputState>({
        fileName: '',
        language: '',
        lines: 0,
        valid: '',
        code: ''
    })

    const [analysis, setAnalysis] = useState<AnalysisState>({
        type: 'quality',
        parameters: {}
    })

    const [aiSettings, setAISettings] = useState({
        temperature: 0.3,
        tokens: 3000,
        top_p: 0.9
    })

    const validateInput = () => {
        const selectedPatameterCount =
            Object.values(analysis.parameters).filter(Boolean).length

        const parametersReady =
            selectedPatameterCount ===
            PARAMETER_FIELDS[analysis.type].length

        const isValid = inputCode.valid === 'Valid' &&
            analysis.type !== '' && parametersReady

        return isValid
    }

    const normalizeInput = () => {
        return {
            "analysis_type": analysis.type,
            "code": {
                "content": inputCode.code,
                "language": inputCode.language,
                "line_count": inputCode.lines,
                "file_name": inputCode.fileName
            },
            "parameters": analysis.parameters,
            "generation_params": {
                "temperature": aiSettings.temperature,
                "max_tokens": aiSettings.tokens,
                "top_p": aiSettings.top_p
            }
        }
    }

    const handleRun = () => {
        const normalizedInput = normalizeInput()
        console.log(normalizedInput)
        // askOllama()
    }


    return (
        <>
            <CodeInput inputCode={inputCode} setInputCode={setInputCode} />
            <AnalysisType analysis={analysis} setAnalysis={setAnalysis} />
            <AnalysisParameters analysis={analysis} setAnalysis={setAnalysis} />
            <AISettings aiSettings={aiSettings} setAISettings={setAISettings} />
            <div className="setup-footer">
                <button
                    className="button button--primary" type="button"
                    onClick={handleRun}
                    disabled={!validateInput()}
                >Generate Analysis</button>
            </div>
        </>
    )
}