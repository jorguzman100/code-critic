export const CodeInput = () => {
    const fileName = "invoice.js"
    const detectedCodeLanguage = "JavaScript"
    const codeLines = 128
    const valid = 'Valid'
    const codeExample =
        `function calculateInvoice(items, taxRate) {
  let subtotal = 0;

  for (const item of items) {
    subtotal += item.price * item.quantity;
  }

  const tax = subtotal * taxRate;
  return {
    subtotal,
    tax,
    total: subtotal + tax
  };
}`

    return (
        <section className="code-area" aria-labelledby="input-title">
            <div className="section-title">
                <div>
                    <h2 id="input-title">Code input</h2>
                    <p>100-500 lines</p>
                </div>

                <div className="input-actions" aria-label="Input method">
                    <button className="is-active" type="button">Paste</button>
                    <label htmlFor="file-upload">Upload</label>
                    <button type="button">AI Generate</button>
                    <input className="file-input" id="file-upload" type="file" accept=".js,.jsx,.ts,.tsx,.py,.java,.html,.css,.json,.txt" />
                </div>
            </div>

            <label className="code-editor" htmlFor="code-input">
                <span className="code-editor__bar">
                    <strong>{fileName}</strong>
                    <span>{detectedCodeLanguage}</span>
                    <span>{codeLines} lines</span>
                    <span className="tag tag--ok">{valid}</span>
                </span>
                <textarea id="code-input" spellCheck="false" wrap="off" defaultValue={codeExample} />
            </label>
        </section>
    )
}