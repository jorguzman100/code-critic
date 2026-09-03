# 👨🏻‍💻 Code Critic

Code Critic turns source code into a focused, useful AI review.

Add code, choose what matters, inspect the findings, and export the report.

```txt
Code → validation → normalization → focused prompt → AI → verified report → export
```

## 👀 Project Overview

Code Critic reviews source files between 100 and 500 lines.

You can paste code, upload a file, or ask the AI to generate a sample. The app detects the language, checks the input, and guides you through four analysis types.

Language detection is intentionally limited to JavaScript, HTML/CSS, SQL, Python, TypeScript, Bash/Shell, Java, C#, PowerShell, C++, PHP, Go, C, Rust, and Kotlin. The selection uses the [2025 Stack Overflow Developer Survey](https://survey.stackoverflow.co/2025/technology#most-popular-technologies) as a practical popularity reference; limiting Highlight.js to this focused set reduces false positives between unrelated language grammars.

| Analysis | Available choices | Report coverage |
| --- | --- | --- |
| 🔎 Quality | 3 strictness levels, 6 naming styles, 5 organization styles | 10 checks for readability, complexity, and best practices |
| 🛡️ Security | 4 frameworks, 5 severity thresholds, 7 vulnerability categories | 7 checks for vulnerabilities, risk, and remediation |
| ⚡ Performance | 6 priorities, 6 algorithm focuses, 6 resource constraints | 6 checks for bottlenecks, impact, and optimization |
| 🧱 Maintainability | 3 complexity levels, 6 naming styles, 3 dependency depths, 3 debt levels | 10 checks for structure, naming, complexity, dependencies, and technical debt |

Each report answers three practical questions:

- **What was found?** Clear pass, fail, confirmed issue, review, or N/A results
- **Where is it?** Exact lines, function or code section, and a highlighted excerpt
- **What should happen next?** A simple explanation and a concrete recommended action

The result is easy to scan, but detailed enough to help someone understand and improve the code.

## 🧰 Tech Stack

| Layer | Tooling |
| --- | --- |
| 🎛️ Frontend | React, TypeScript, Vite, Highlight.js |
| ⚙️ Backend | Node.js, TypeScript, Express |
| 🤖 AI | OpenAI by default or Ollama for a free on-device option |
| 🧹 Processing | JSON parsing, validation, cleanup, and report preparation |
| 📤 Export | Plain text, Markdown, and interactive HTML |

## 🚀 Setup And Run

### ✅ Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) or Docker Engine with Docker Compose
- Internet access for the first Docker build, model downloads, and OpenAI requests
- For OpenAI: **8 GB RAM** and about **2 GB free disk space** are recommended
- For Ollama: **16 GB RAM** and about **10 GB free disk space** are recommended
- [Node.js 24 LTS](https://nodejs.org/en/download/) only when running without Docker
- [Ollama](https://ollama.com/) only when using Ollama without Docker

### 📥 Get The Project And Set Up OpenAI

OpenAI is the default and simplest option. It is fast, more consistent, and requires an API key.

1. Clone and open the project:

   ```bash
   git clone https://gitea.kood.tech/jorgeguzmanrojas/code-critic.git
   cd code-critic
   ```

2. Create a key on the [OpenAI API key page](https://platform.openai.com/api-keys).

3. Create the environment file:

   ```bash
   cp .env.example .env
   ```

4. Add the key to `.env`:

   ```env
   # Keep this key private
   OPENAI_API_KEY=your_api_key_here
   ```

The default [`gpt-5.6-luna`](https://developers.openai.com/api/docs/models/gpt-5.6-luna) model keeps the cost very small. During development and testing, 21 requests cost **$0.04**. A similar project review should normally stay below **$0.05**.

### 🐳 Option 1: Run With Docker

This is the easiest way to run the complete app.

1. Start Docker.

2. Build and start Code Critic from the root folder:

```bash
docker compose up --build -d
```

3. Open:

```txt
http://localhost:3000
```

4. Stop the app when finished:

```bash
docker compose down
```

With OpenAI selected, Docker starts only Code Critic. Ollama and its model are not downloaded.

<details>
<summary><strong>🧑‍💻 Option 2: Run Without Docker</strong></summary>
<br>

Use two terminals opened in the project folder.

1. Start the backend in the first terminal:

```bash
cd backend
npm ci
npm run dev
```

2. Start the frontend in the second terminal:

```bash
cd frontend
npm ci
npm run dev
```

3. Open:

```txt
http://localhost:5173
```

The connection stays simple:

```txt
Browser :5173 → Vite proxy → Backend :3001 → selected AI provider
```

Press `Ctrl + C` in both terminals to stop the app.

</details>
<br>

<details>
<summary><strong>🏠 Prefer The Free Ollama Option?</strong></summary>
<br>

Ollama runs the AI model on your computer. It is free and keeps the code on your machine.

Change the provider in `.env`:

```env
# Use the free Ollama provider
AI_PROVIDER=ollama
```

With Docker, run the same command from Option 1. Docker starts Ollama and downloads the 4.7 GB `qwen2.5-coder:7b` model on the first run. Later runs reuse it.

Without Docker:

1. Download and install Ollama from the [official Ollama download page](https://ollama.com/download).

   - macOS or Windows: download the installer, open it, and follow the steps
   - Linux: run the official installation command

   ```bash
   curl -fsSL https://ollama.com/install.sh | sh
   ```

2. Confirm that Ollama is installed:

   ```bash
   ollama --version
   ```

3. Download the Code Critic model once:

   ```bash
   ollama pull qwen2.5-coder:7b
   ```

Then follow Option 2.

</details>
<br>


<details>
<summary><strong>💡 What To Expect From Either AI Provider</strong></summary>
<br>

For the clearest and most repeatable project review, use the default OpenAI provider with the included code samples. Ollama remains a useful free, private, on-device alternative and may show more output variation because the selected model is compact.

Both providers can occasionally miss context or return an incorrect finding. Code Critic checks the response structure, required report content, and code locations, but it cannot prove that every AI interpretation is factually correct. Compare important findings with the submitted code, as [OpenAI also recommends verifying important information](https://help.openai.com/en/articles/8313428-does-chatgpt-tell-the-truth).

The Ollama's selected model is compact and made for code tasks. It keeps the experience free and on-device, but may take longer or follow detailed output instructions less consistently than OpenAI.

The under-60-second project target represents typical submissions using the default OpenAI setup. Dockerized Ollama may exceed that target because Code Critic uses its portable [standard CPU-only container](https://docs.ollama.com/docker) instead of hardware-specific GPU configuration. Ollama also recommends [avoiding CPU offloading for the best performance](https://docs.ollama.com/context-length).

This tradeoff keeps the optional Ollama experience free, private, and easy to start with the same Docker command on different computers. Response time then depends on the reviewer’s available hardware and Docker resources.

**AI Generate** is an extra convenience feature. If Ollama creates fewer than the required 100 lines, Code Critic marks the sample as invalid. Select **AI Generate** again or use one of the included samples.

</details>
<br>

## 🧭 Usage Guide

1. Paste code, upload a file, or select **AI Generate**.
2. Check the detected language, line count, and validation result.
3. Choose Quality, Security, Performance, or Maintainability.
4. Select the analysis options that match your goal.
5. Keep the suggested AI settings or adjust them when needed.
6. Select **Generate Analysis**.
7. Read the summary and expand each metric card.
8. Open **Developer Details** to see how the result was produced.
9. Export the report as text, Markdown, or HTML.

### 🎚️ Suggested AI Settings

The suggested settings change automatically, but you can adjust them before starting the analysis.

| Parameter | Suggested default | What it controls |
| --- | --- | --- |
| 🌡️ Temperature | `0.1` for Security and Performance; `0.2` for Quality and Maintainability | Lower values keep findings consistent; slightly higher values allow broader improvement suggestions |
| 📏 Maximum output tokens | `3,000` for 100–199 lines; `4,000` for 200–349; `5,000` for 350–500 | Gives larger submissions enough room for a complete report |
| 🎯 Top-p | `0.8` for Security and Performance; `0.9` for Quality and Maintainability | Lower values keep the response focused; slightly higher values allow a wider range of useful wording and recommendations |

### 📊 Scoring

| Result | Meaning | Score effect |
| --- | --- | --- |
| ✅ Pass | The visible code satisfies the check | Earns the audit point |
| ⚠️ Fail | A quality, performance, or maintainability problem is visible | Earns no point |
| 🚨 Confirmed issue | A security problem has clear supporting evidence | Earns no point |
| 🔍 Review | More source code or project context is needed | Excluded from the score |
| ➖ N/A | The check does not apply to the submitted code | Excluded from the score |

The percentage is the passed audit points divided by all scored audit points. For example, 8 passed audits out of 10 scored audits gives a score of 80%.

Review is excluded because the submitted code does not contain enough evidence for a fair result. Counting it as Pass or Fail would make the score misleading. N/A is excluded because the check does not apply.

## ✅ Core Features

The source of truth defines the required review flow. Code Critic covers each part directly:

| Flow | Source-of-truth requirement | What Code Critic delivers |
| --- | --- | --- |
| Input Code | ⌨️ Paste and file upload | Both input methods accept the required 100–500 lines |
| Input Code | 🔤 Language detection | The language is detected automatically and shown before analysis |
| Input Code | ✅ Input validation | Empty text, non-code, unsupported files, and invalid line counts are stopped with clear feedback |
| Input Code | 🧹 Input normalization | Code, language, line count, selected parameters, and AI settings become one consistent request |
| Analysis | 🧩 At least 2 analysis types | All 4 specified types: Quality, Security, Performance, and Maintainability |
| Analysis | 🎛️ Purpose-specific parameters | Several clear choices for every required parameter, from strictness and security framework to resource limits and technical debt |
| AI | 🧠 Focused prompt engineering | Every analysis type has its own template, selected parameters, rules, output format, and few/one-shot example |
| AI | 🎚️ AI request controls | Temperature and top-p defaults adapt to the analysis type, while maximum output tokens adapt to the submitted line count |
| AI | 🛟 Reliable API handling | Timeouts, authentication, rate limits, provider failures, and invalid responses produce useful messages |
| Post-processing | 🧼 Post-processing | The response is parsed, checked for missing fields, cleaned, ordered, and prepared for display |
| Report | 📋 Complete structured analysis | Every report includes the metrics and checks required for its selected analysis type |
| Report | 🎯 Actionable results | Findings include evidence, context, a plain explanation, and a practical next action |
| Report | 👀 Review before export | The complete interactive report stays visible before download |
| Report | 📤 Multiple export formats | Reports download as plain text, Markdown, or interactive HTML with highlighted code |

## 🎁 Extra Functionality

Code Critic goes beyond the required flow to make the experience faster, clearer, and more useful:

| Flow | Added value | Why it helps |
| --- | --- | --- |
| Input Code | 🧪 Ready-made samples | Focused, full-flow, and invalid examples make every feature quick to explore |
| Input Code | 🤖 AI-generated input | A sample can be requested from the screen and is checked by the same input validation before analysis |
| Analysis | 🎯 33 focused checks | Each analysis contains several small checks instead of one broad AI opinion |
| AI | 🧠 Two AI providers | OpenAI offers the smooth default experience; Ollama provides a free on-device choice |
| AI | 🐳 Provider-aware Docker | One command starts the app and only the selected provider, so OpenAI does not download Ollama |
| Post-processing | 👨🏻‍💻 Developer Details | Shows the normalized input, injected prompt, and AI response |
| Post-processing | 🔬 AI response dashboard | Shows what was received, what was expected, validation, cleanup, formatting, and export readiness |
| Post-processing | 🔁 One-click re-run | Reuses the same normalized input when an AI response does not pass validation |
| Report | 📍 Precise source evidence | Findings point to the exact line range and function or code section |
| Report | 🌈 Expandable highlighted excerpts | Relevant source code can be opened directly inside each finding |
| Report | 📊 App-calculated scoring | Weighted scores keep conclusive results separate from Review and N/A |
| Report | 🌓 Light and dark themes | Keeps the full input-to-report experience comfortable and easy to scan |

The goal is simple: make AI code analysis transparent, useful, and easy to act on from the first screen to the final export.
