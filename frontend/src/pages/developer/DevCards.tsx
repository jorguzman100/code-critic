import { DevCard } from "./DevCard"

export const DevCards = ({ normalizedInput }) => {
    return (
        <section
            className="analysis-contract analysis-contract--quality"
            aria-label="Quality AI contract"
        >
            <DevCard normalizedInput={normalizedInput} />
            <DevCard />
        </section>
    )
}