# Code Critic samples

Use these files to test copy-paste, file upload, language detection, validation, and every analysis type required by the project source of truth.

The focused filenames tell you which analysis to select and which report metrics should appear. The integral samples contain issues across all four analysis types, so you can run the same file several times with different selections and parameters.

## Focused analysis samples

| File | Select | Required report metrics | Language | Lines |
| --- | --- | --- | --- | ---: |
| `analysis-quality-javascript-readability-complexity-best-practices.js` | Quality | readability, complexity, best practices | JavaScript | 148 |
| `analysis-security-typescript-vulnerabilities-risk-remediations.ts` | Security | vulnerabilities, risk, remediations | TypeScript | 153 |
| `analysis-performance-python-bottlenecks-optimizations-impact.py` | Performance | bottlenecks, optimizations, impact | Python | 153 |
| `analysis-maintainability-java-structure-naming-complexity-dependencies-refactoring.java` | Maintainability | structure, naming, complexity, dependencies, refactoring | Java | 157 |

## Integral samples

| File | Select | Main situations to inspect | Language | Lines |
| --- | --- | --- | --- | ---: |
| `integral-javascript-all-analysis-types-booking-service.js` | Any of the four types | booking validation, unsigned session data, nested availability search, mixed responsibilities | JavaScript | 157 |
| `integral-python-all-analysis-types-inventory-import.py` | Any of the four types | inventory import, unsafe option parsing, repeated product lookup, mixed import and reporting flow | Python | 163 |
| `integral-html-all-analysis-types-admin-dashboard.html` | Any of the four types | dashboard markup, DOM injection, request handling, inline styling and scripting | HTML | 176 |

## Validation samples

| File | Expected result | Lines |
| --- | --- | ---: |
| `validation-invalid-too-short-javascript.js` | Reject because it contains fewer than 100 lines | 14 |
| `validation-invalid-over-500-lines-javascript.js` | Reject because it contains more than 500 lines | 505 |
| `validation-invalid-non-code.txt` | Reject because no supported programming language can be detected | 111 |

## Suggested manual flow

1. Upload one focused file and confirm its filename, line count, and language in the normalized input
2. Select the analysis named in the filename and choose its parameters
3. Generate the analysis and confirm that every required report metric appears
4. Repeat with the integral files while changing the selected analysis type
5. Upload each validation sample and confirm that the UI shows the expected validation message

The focused and integral code files stay within the required 100–500-line range. The two boundary fixtures intentionally fall outside that range.
