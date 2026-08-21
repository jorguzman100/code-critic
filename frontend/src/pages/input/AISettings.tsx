export const AISettings = () => {
    return (
        <section className="ai-settings" aria-labelledby="ai-title">
            <h2 id="ai-title">AI Settings</h2>
            <div className="ai-settings__body">
                <label className="range-field">
                    <span>
                        Temp
                        <strong>0.3</strong>
                    </span>
                    <input type="range" min="0" max="1" step="0.1" defaultValue="0.3" />
                </label>
                <label className="range-field">
                    <span>
                        Tokens
                        <strong>1500</strong>
                    </span>
                    <input type="range" min="500" max="3000" step="100" defaultValue="1500" />
                </label>
                <label className="range-field">
                    <span>
                        Top-p
                        <strong>0.9</strong>
                    </span>
                    <input type="range" min="0" max="1" step="0.1" defaultValue="0.9" />
                </label>
            </div>
        </section>
    )
}