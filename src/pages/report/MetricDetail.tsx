export const MetricDeatil = () => {
    return (
        <article className="check-item check-item--pass">
            <div className="check-head"><span className="check-state">Pass</span><strong className="help-term" tabIndex={0} data-help="Naming checks whether identifiers explain their purpose. Descriptive, consistent names are better.">Descriptive naming</strong><span>Clear</span></div>
            <p><b>Evidence</b> Lines 1–12 use `items`, `taxRate`, `subtotal`, and `total`.</p>
            <p><b>Action</b> None needed.</p>
        </article>
    )
}