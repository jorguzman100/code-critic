import { useState } from "react"
import {
    ANALYSIS_CONFIG,
    type AnalysisFlowActions,
    type AnalysisState,
    type AnalysisTypeName,
    type CodeInputState,
    type NormalizedAnalysisInput
} from "../../types"
import { CodeInput } from "./CodeInput"
import { AnalysisType } from "./AnalysisType"
import { AnalysisParameters } from "./AnalysisParameters"
import { AISettings } from "./AISettings"
import { ApiErrorMessage } from "../../components/ApiErrorMessage"


// Suggest a token limit based on the submitted code length
const getSuggestedMaxTokens = (lineCount: number) => {
    if (lineCount >= 350) {
        return 5000
    }

    if (lineCount >= 200) {
        return 4000
    }

    return 3000
}

// Security and performance benefit from the most deterministic defaults
const getSuggestedSamplingSettings = (
    analysisType: AnalysisTypeName
) => {
    if (
        analysisType === "security" ||
        analysisType === "performance"
    ) {
        return {
            temperature: 0.1,
            top_p: 0.8
        }
    }

    // Quality and maintainability allow slightly broader recommendations
    return {
        temperature: 0.2,
        top_p: 0.9
    }
}

export const InputFlow = ({
    analysisError,
    isAnalyzing,
    onRunAnalysis,
    onAnalysisStart,
    onAnalysisComplete
}: AnalysisFlowActions) => {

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
        ...getSuggestedSamplingSettings('quality'),
        tokens: 3000,
    })

    const [tokensCustomized, setTokensCustomized] = useState(false)


    // Change the analysis and its recommended sampling defaults together
    const handleAnalysisTypeChange = (type: AnalysisTypeName) => {
        setAnalysis({
            type,
            parameters: {}
        })

        const suggestedSettings =
            getSuggestedSamplingSettings(type)

        setAISettings(previous => ({
            ...previous,
            ...suggestedSettings
        }))
    }


    // Suggest an output size until the user chooses a token value
    const handleCodeLineCountChange = (lineCount: number) => {
        if (tokensCustomized) {
            return
        }

        const suggestedTokens =
            getSuggestedMaxTokens(lineCount)

        setAISettings(previous => {
            if (previous.tokens === suggestedTokens) {
                return previous
            }

            return {
                ...previous,
                tokens: suggestedTokens
            }
        })
    }

    // Require valid code and every selected analysis parameter
    const validateInput = () => {
        const selectedParameterCount =
            Object.values(analysis.parameters).filter(Boolean).length

        const parametersReady =
            selectedParameterCount ===
            ANALYSIS_CONFIG[analysis.type].parameters.length

        return inputCode.valid === 'Ready' && parametersReady
    }

    // Convert form state into the shared prompt and API request shape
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

    const handleRun = async () => {
        onAnalysisStart()

        try {
            const result = await onRunAnalysis(normalizeInput())
            onAnalysisComplete(result)
        } catch {
            // App keeps the structured error visible after the request stops
        }
    }


    return (
        <>
            <CodeInput
                inputCode={inputCode}
                setInputCode={setInputCode}
                aiSettings={aiSettings}
                onLineCountChange={handleCodeLineCountChange}
            />
            <AnalysisType
                analysis={analysis}
                onTypeChange={handleAnalysisTypeChange}
            />
            <AnalysisParameters analysis={analysis} setAnalysis={setAnalysis} />
            <AISettings
                aiSettings={aiSettings}
                setAISettings={setAISettings}
                onTokensCustomized={() => setTokensCustomized(true)}
            />
            {analysisError && (
                <ApiErrorMessage error={analysisError} />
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
