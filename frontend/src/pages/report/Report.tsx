import type { ReportProps } from "../../types"
import { Metrics } from "./Metrics"
import { Overall } from "./Overall"

export const Report = ({ type, overall_score }: ReportProps) => {
    return (
        <section className={`selected-report selected-report--${type} report-shell`}>
            <Overall type={type} {...overall_score} />
            <Metrics />
        </section>
    )
}