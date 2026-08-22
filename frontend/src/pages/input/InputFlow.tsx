import { useState } from "react"
import type { AnalysisState, CodeInputState } from "../../types"
import { CodeInput } from "./CodeInput"
import { AnalysisType } from "./AnalysisType"
import { AnalysisParameters } from "./AnalysisParameters"
import { AISettings } from "./AISettings"


export const InputFlow = () => {

    const [inputCode, setInputCode] = useState<CodeInputState>({
        fileName: 'No file selected',
        language: 'No language detected',
        lines: 0,
        valid: 'Pending',
        code: ''
    })

    const [analysis, setAnalysis] = useState<AnalysisState>({
        type: 'quality',
        parameters: {}
    })

    

    return (
        <>
            <CodeInput inputCode={inputCode} setInputCode={setInputCode}/>
            <AnalysisType analysis={analysis} setAnalysis={setAnalysis} />
            <AnalysisParameters analysis={analysis} setAnalysis={setAnalysis} />
            <AISettings />
            <div className="setup-footer">
                <button className="button button--primary" type="button">Run</button>
            </div>
        </>
    )

}