import { useState } from "react"
import { ANALYSIS_CONFIG, type AnalysisState, type CodeInputState, type NormalizedAnalysisInput } from "../../types"
import { CodeInput } from "./CodeInput"
import { AnalysisType } from "./AnalysisType"
import { AnalysisParameters } from "./AnalysisParameters"
import { AISettings } from "./AISettings"


export const InputFlow = ({
    analysisError,
    isAnalyzing,
    onRunAnalysis,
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
        temperature: 0.1,
        tokens: 3000,
        top_p: 0.9
    })

    // Scale the default automatically but preserve a deliberate slider choice
    const getMaxTokens = (lineCount: number) => {
        if (aiSettings.tokens !== 3000) {
            return aiSettings.tokens
        }

        if (lineCount >= 350) {
            return 5000
        }

        if (lineCount >= 200) {
            return 4000
        }

        return 3000
    }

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
                "max_tokens": getMaxTokens(inputCode.lines),
                "top_p": aiSettings.top_p
            }
        }
    }

    const handleRun = async () => {
        onAnalysisStart()

        try {
            const result = await onRunAnalysis(normalizeInput())
            onAnalysisComplete(result)
        } catch {
            // App already provides the related user-facing error message
        }
    }


    return (
        <>
            <CodeInput inputCode={inputCode} setInputCode={setInputCode} aiSettings={aiSettings} />
            <AnalysisType analysis={analysis} setAnalysis={setAnalysis} />
            <AnalysisParameters analysis={analysis} setAnalysis={setAnalysis} />
            <AISettings aiSettings={aiSettings} setAISettings={setAISettings} />
            {analysisError && (
                <p className="analysis-error" role="alert">
                    {analysisError}
                </p>
            )}
            {isAnalyzing && (
                <p className="analysis-progress" role="status">
                    AI analysis in progress. Please wait before starting another analysis.
                </p>
            )}
            <div className="setup-footer">
                <button
                    className={
                        `button button--primary ${isAnalyzing ? 'is-generating' : ''}`
                    }
                    type="button"
                    onClick={handleRun}
                    disabled={isAnalyzing || !validateInput()}
                    aria-busy={isAnalyzing}
                >
                    {isAnalyzing ? 'Analyzing...' : 'Generate Analysis'}
                </button>
            </div>
        </>
    )
}