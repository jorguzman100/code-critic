export const AnalysisType = () => {
    return (
        <section className="analysis-type-area" aria-labelledby="analysis-type-title">
            <div className="section-title">
                <div>
                    <h2 id="analysis-type-title">Analysis type</h2>
                </div>
            </div>

            <div className="analysis-row" aria-label="Analysis type">
                <label className="analysis-option">
                    <input id="analysis-quality" type="radio" name="analysis-type" defaultChecked />
                    <span className="analysis-option__head">
                        <span className="analysis-icon">Q</span>
                        <strong>Quality</strong>
                    </span>
                </label>

                <label className="analysis-option">
                    <input id="analysis-security" type="radio" name="analysis-type" />
                    <span className="analysis-option__head">
                        <span className="analysis-icon">S</span>
                        <strong>Security</strong>
                    </span>
                </label>

                <label className="analysis-option">
                    <input id="analysis-performance" type="radio" name="analysis-type" />
                    <span className="analysis-option__head">
                        <span className="analysis-icon">P</span>
                        <strong>Performance</strong>
                    </span>
                </label>

                <label className="analysis-option">
                    <input id="analysis-maintainability" type="radio" name="analysis-type" />
                    <span className="analysis-option__head">
                        <span className="analysis-icon">M</span>
                        <strong>Maintainability</strong>
                    </span>
                </label>
            </div>

        </section>
    )
}