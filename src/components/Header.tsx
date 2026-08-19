export const Header = () => {
    return (
        <header className="topbar">
            <a className="brand" href="#" aria-label="Code Critic home">
                <span className="brand__mark" aria-hidden="true">
                    <svg viewBox="0 0 64 64" focusable="false">
                        <path d="M25 22L15 32L25 42" />
                        <path d="M39 22L49 32L39 42" />
                        <path d="M30 43L36 21" />
                    </svg>
                </span>
                <span>
                    <strong>Code Critic</strong>
                    <small>AI code analysis reports</small>
                </span>
            </a>

            <label className="theme-toggle">
                <input className="theme-input" type="checkbox" />
                <span className="theme-icon" aria-hidden="true">☀</span>
                <span className="theme-toggle__track" aria-hidden="true">
                    <span className="theme-toggle__knob"></span>
                </span>
                <span className="theme-icon" aria-hidden="true">◐</span>
            </label>
        </header>
    )
}