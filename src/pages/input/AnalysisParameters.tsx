export const AnalysisParameters = () => {
    return (
        <section className="parameter-area" aria-labelledby="parameter-title">
            <div className="section-title">
                <div>
                    <h2 id="parameter-title">Parameters</h2>
                </div>
            </div>

            <div className="analysis-forms" aria-label="Analysis-specific parameters">
                <div className="parameter-card analysis-form analysis-form--quality">
                    <h3>Quality</h3>
                    <div className="settings-grid">
                        <div className="select-field">
                            <span>Strictness</span>
                            <details className="select-menu">
                                <summary>High</summary>
                                <div className="select-menu__options">
                                    <button type="button">High</button>
                                    <button type="button">Medium</button>
                                    <button type="button">Low</button>
                                </div>
                            </details>
                        </div>
                        <div className="select-field">
                            <span>Naming</span>
                            <details className="select-menu">
                                <summary>camelCase</summary>
                                <div className="select-menu__options">
                                    <button type="button">camelCase</button>
                                    <button type="button">snake_case</button>
                                    <button type="button">PascalCase</button>
                                </div>
                            </details>
                        </div>
                        <div className="select-field">
                            <span>Structure</span>
                            <details className="select-menu">
                                <summary>Functional modules</summary>
                                <div className="select-menu__options">
                                    <button type="button">Functional modules</button>
                                    <button type="button">Class-based modules</button>
                                    <button type="button">Framework components</button>
                                </div>
                            </details>
                        </div>
                    </div>
                </div>

                <div className="parameter-card analysis-form analysis-form--security">
                    <h3>Security</h3>
                    <div className="settings-grid">
                        <div className="select-field">
                            <span>Framework</span>
                            <details className="select-menu">
                                <summary>OWASP ASVS</summary>
                                <div className="select-menu__options">
                                    <button type="button">OWASP ASVS</button>
                                    <button type="button">OWASP Top 10</button>
                                    <button type="button">CWE</button>
                                </div>
                            </details>
                        </div>
                        <div className="select-field">
                            <span>Severity</span>
                            <details className="select-menu">
                                <summary>Medium and above</summary>
                                <div className="select-menu__options">
                                    <button type="button">Critical only</button>
                                    <button type="button">High and above</button>
                                    <button type="button">Medium and above</button>
                                </div>
                            </details>
                        </div>
                        <div className="select-field">
                            <span>Category</span>
                            <details className="select-menu">
                                <summary>Input validation</summary>
                                <div className="select-menu__options">
                                    <button type="button">Input validation</button>
                                    <button type="button">Authentication</button>
                                    <button type="button">Data exposure</button>
                                </div>
                            </details>
                        </div>
                    </div>
                </div>

                <div className="parameter-card analysis-form analysis-form--performance">
                    <h3>Performance</h3>
                    <div className="settings-grid">
                        <div className="select-field">
                            <span>Priority</span>
                            <details className="select-menu">
                                <summary>Runtime speed</summary>
                                <div className="select-menu__options">
                                    <button type="button">Runtime speed</button>
                                    <button type="button">Memory usage</button>
                                    <button type="button">Network cost</button>
                                </div>
                            </details>
                        </div>
                        <div className="select-field">
                            <span>Focus</span>
                            <details className="select-menu">
                                <summary>Loops and data access</summary>
                                <div className="select-menu__options">
                                    <button type="button">Loops and data access</button>
                                    <button type="button">Async behavior</button>
                                    <button type="button">Rendering work</button>
                                </div>
                            </details>
                        </div>
                        <div className="select-field">
                            <span>Runtime</span>
                            <details className="select-menu">
                                <summary>Browser runtime</summary>
                                <div className="select-menu__options">
                                    <button type="button">Browser runtime</button>
                                    <button type="button">Server runtime</button>
                                    <button type="button">Low-memory device</button>
                                </div>
                            </details>
                        </div>
                    </div>
                </div>

                <div className="parameter-card analysis-form analysis-form--maintainability">
                    <h3>Maintainability</h3>
                    <div className="settings-grid">
                        <div className="select-field">
                            <span>Complexity</span>
                            <details className="select-menu">
                                <summary>Moderate</summary>
                                <div className="select-menu__options">
                                    <button type="button">Low</button>
                                    <button type="button">Moderate</button>
                                    <button type="button">High</button>
                                </div>
                            </details>
                        </div>
                        <div className="select-field">
                            <span>Dependencies</span>
                            <details className="select-menu">
                                <summary>Direct dependencies</summary>
                                <div className="select-menu__options">
                                    <button type="button">Direct dependencies</button>
                                    <button type="button">Direct and transitive</button>
                                    <button type="button">Full module graph</button>
                                </div>
                            </details>
                        </div>
                        <div className="select-field">
                            <span>Debt</span>
                            <details className="select-menu">
                                <summary>Refactor priority</summary>
                                <div className="select-menu__options">
                                    <button type="button">Refactor priority</button>
                                    <button type="button">Change risk</button>
                                    <button type="button">Future cost</button>
                                </div>
                            </details>
                        </div>
                    </div>
                </div>
            </div>

        </section>
    )
}