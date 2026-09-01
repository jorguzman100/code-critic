import type { ChangeEvent } from "react"
import type { AISettingsProps } from "../../types"

export const AISettings = ({
    aiSettings,
    setAISettings,
    onTokensCustomized
}: AISettingsProps) => {

    const handleAISettingsChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.currentTarget

        // Stop automatic token suggestions after the user changes the value
        if (name === 'tokens') onTokensCustomized()

        setAISettings(prev => ({
            ...prev,
            [name]: Number(value)
        }))
    }

    return (
        <section className="ai-settings" aria-labelledby="ai-title">
            <h2 id="ai-title">AI Settings</h2>
            <div className="ai-settings__body">
                <label className="range-field">
                    <span>
                        Temp
                        <strong>{aiSettings.temperature}</strong>
                    </span>
                    <input
                        type="range" min="0" max="2" step="0.1"
                        name='temperature'
                        value={aiSettings.temperature}
                        onChange={handleAISettingsChange}
                    />
                </label>
                <label className="range-field">
                    <span>
                        Tokens
                        <strong>{aiSettings.tokens}</strong>
                    </span>
                    <input
                        type="range" min="1500" max="9000" step="100"
                        name='tokens'
                        value={aiSettings.tokens}
                        onChange={handleAISettingsChange}
                    />
                </label>
                <label className="range-field">
                    <span>
                        Top-p
                        <strong>{aiSettings.top_p}</strong>
                    </span>
                    <input
                        type="range" min="0" max="1" step="0.1"
                        name="top_p"
                        value={aiSettings.top_p}
                        onChange={handleAISettingsChange}
                    />
                </label>
            </div>
        </section>
    )
}
