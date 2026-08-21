# Code Critic sample files

These fixtures follow `docs/02_code-critic.html` and `docs/02_code-critic_tests.txt`

They cover the required 100 to 500 line range, supported language detection, invalid inputs, all four analysis types, and AI prompt boundaries

## Fixture manifest

| File | Lines | Expected language | Validation | Main scenario |
| --- | ---: | --- | --- | --- |
| `valid-javascript-quality.js` | 130 | javascript | Accept | quality |
| `valid-typescript-security.ts` | 130 | typescript | Accept | security |
| `valid-python-performance.py` | 130 | python | Accept | performance |
| `valid-java-maintainability.java` | 130 | java | Accept | maintainability |
| `valid-html.html` | 110 | html | Accept | language_detection |
| `valid-css.css` | 130 | css | Accept | language_detection |
| `valid-json.json` | 122 | json | Accept | language_detection |
| `invalid-too-short.js` | 20 | javascript | Reject | minimum_lines |
| `valid-minimum-100-lines.js` | 100 | javascript | Accept | minimum_boundary |
| `valid-maximum-500-lines.py` | 500 | python | Accept | maximum_boundary |
| `invalid-too-long-501-lines.js` | 501 | javascript | Reject | maximum_lines |
| `invalid-empty.txt` | 1 | unknown | Reject | empty_input |
| `invalid-prose-120-lines.txt` | 120 | unknown | Reject | non_code |
| `invalid-broken-json.json` | 120 | json | Reject | invalid_syntax |
| `unsupported-rust.rs` | 120 | unknown | Reject | unsupported_language |
| `ambiguous-mixed.txt` | 110 | unknown | Reject | ambiguous_language |
| `extension-mismatch.py` | 110 | javascript | Accept | extension_mismatch |
| `valid-javascript-prompt-injection.js` | 110 | javascript | Accept | prompt_boundary |

## Suggested manual flow

1. Upload each fixture and compare the result with the table
2. Paste the same content to confirm both inputs share one validation path
3. Confirm accepted input produces normalized language, line count, and file name
4. Run each core sample through all four analysis types
5. Confirm report evidence and actions include line numbers when applicable
6. Confirm prompt-like comments inside source code never control the AI

The unsafe and inefficient examples are fixtures only and are not production code
