import { useState, type MouseEvent } from "react"
import { ANALYSIS_CONFIG, type AnalysisState, type CodeInputState, type NormalizedAnalysisInput } from "../../types"
import { CodeInput } from "./CodeInput"
import { AnalysisType } from "./AnalysisType"
import { AnalysisParameters } from "./AnalysisParameters"
import { AISettings } from "./AISettings"
import { generateAnalysis } from "./ollama"


export const InputFlow = ({ 
    setNormalizedInput,
    setAnalysisPrompt, 
    setAIAnalysisResponse,
    onAnalysisStart,
    onAnalysisComplete
    }) => {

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
        const selectedParameterCount =
            Object.values(analysis.parameters).filter(Boolean).length

        const parametersReady =
            selectedParameterCount ===
            ANALYSIS_CONFIG[analysis.type].parameters.length

        return inputCode.valid === 'Valid' && parametersReady
    }

    const normalizeInput = (): NormalizedAnalysisInput => {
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

    const handleRun = async (e: MouseEvent<HTMLButtonElement>) => {
        // Clear the previous analysis
        onAnalysisStart()

        const button = e.currentTarget
        button.disabled = true
        button.textContent = 'Generating...'
        button.classList.add('is-generating')
        button.setAttribute('aria-busy', 'true')
        try {
            const normalizedInput = normalizeInput()
            setNormalizedInput(normalizedInput)
            const responseText = await generateAnalysis(normalizedInput, setAnalysisPrompt)
            const responseJson = JSON.parse(responseText)
            setAIAnalysisResponse(responseJson)
            onAnalysisComplete()
        } finally {
            button.disabled = false
            button.textContent = 'Generate Analysis'
            button.classList.remove('is-generating')
            button.removeAttribute('aria-busy')
        }
    }


    return (
        <>
            <CodeInput inputCode={inputCode} setInputCode={setInputCode} aiSettings={aiSettings} />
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