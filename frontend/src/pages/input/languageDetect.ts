// This functionality was built with AI
// because I did not know all the code languages patterns
// and the corresponding regex complexity
// I explored using libraries but they were not proper for this project purposes, for example:
// highlight.js (works well for grammar coloring, but not for language detection)
// Github Languages API (does not work for pasted code)
// VS Code ML detector(excessive for this project, we would need to add heavy other resources)
// Github Linguist (no integration with React, it is Ruby-based)


// Detect languages from file extensions and common syntax patterns
// Weighted signals allow prose and unsupported input to remain unknown

import type { CodeValidation, LanguageDefinition, LanguageDetection } from "../../types";
import { CODE_INPUT_LIMITS, SUPPORTED_LANGUAGES, type DetectableLanguage } from "./languages";

// Count up to three matches so repetition does not dominate
const countMatches = (
    code: string,
    pattern: RegExp,
) => {
    return Math.min(
        code.match(pattern)?.length ?? 0,
        3,
    );
};

// Each language uses distinctive extensions and syntax signals
const languageDefinitions: Record<
    DetectableLanguage,
    LanguageDefinition
> = {
    javascript: {
        extensions: ["js", "jsx", "mjs", "cjs"],
        rules: [
            {
                pattern:
                    /\b(const|let|var)\s+[A-Za-z_$][\w$]*/g,
                weight: 2,
            },
            {
                pattern:
                    /\bfunction\s+[A-Za-z_$][\w$]*\s*\(/g,
                weight: 3,
            },
            {
                pattern: /=>/g,
                weight: 2,
            },
            {
                pattern:
                    /\b(console|document|window)\./g,
                weight: 3,
            },
            {
                pattern:
                    /\b(import|export)\s+(default\s+|\{)?/g,
                weight: 2,
            },
            {
                pattern:
                    /\b(require|module\.exports)\b/g,
                weight: 3,
            },
        ],
    },

    html: {
        extensions: ["html", "htm"],
        rules: [
            {
                pattern: /<!doctype\s+html>/gi,
                weight: 10,
            },
            {
                pattern:
                    /<\/?(html|head|body|main|section|article|div)\b/gi,
                weight: 4,
            },
            {
                pattern:
                    /<\/?(form|input|button|table|script|style|link|meta)\b/gi,
                weight: 3,
            },
            {
                pattern:
                    /\b(class|id|href|src)=["'][^"']*["']/gi,
                weight: 2,
            },
        ],
    },

    css: {
        extensions: ["css"],
        rules: [
            {
                pattern:
                    /@(media|keyframes|supports|import|font-face)\b/gi,
                weight: 5,
            },
            {
                pattern:
                    /^\s*(?:[.#][\w-]+|:root|(?:html|body|main|section|article|header|footer|nav|form|button|input|table|ul|ol|li|a|p|h[1-6])(?:[.#][\w-]+)?)(?:\s*[>+~ ]\s*[.#]?[\w-]+)*(?:\s*:[\w()-]+)?\s*(?:,\s*[^{}]+)*\{/gim,
                weight: 4,
            },
            {
                pattern:
                    /^\s*(?:--[\w-]+|color|background(?:-color)?|display|position|margin(?:-[a-z]+)?|padding(?:-[a-z]+)?|font(?:-[a-z]+)?|border(?:-[a-z]+)?|width|height|gap|grid(?:-[a-z]+)?|flex(?:-[a-z]+)?|align-items|justify-content)\s*:\s*[^;{}]+;/gim,
                weight: 3,
            },
        ],
    },

    sql: {
        extensions: ["sql"],
        rules: [
            {
                pattern:
                    /\bSELECT\s+.+\s+FROM\b/gi,
                weight: 6,
            },
            {
                pattern:
                    /\b(INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM)\b/gi,
                weight: 5,
            },
            {
                pattern:
                    /\b(CREATE|ALTER|DROP)\s+(TABLE|VIEW|INDEX|DATABASE)\b/gi,
                weight: 5,
            },
            {
                pattern:
                    /\b(INNER|LEFT|RIGHT|FULL)?\s*JOIN\s+\w+\s+ON\b/gi,
                weight: 4,
            },
            {
                pattern:
                    /\b(GROUP\s+BY|ORDER\s+BY|HAVING|WHERE)\b/gi,
                weight: 2,
            },
        ],
    },

    python: {
        extensions: ["py"],
        rules: [
            {
                pattern:
                    /^\s*def\s+\w+\s*\([^)]*\)\s*(?:->\s*[^:]+)?\s*:/gm,
                weight: 5,
            },
            {
                pattern:
                    /^\s*class\s+\w+(?:\([^)]*\))?\s*:/gm,
                weight: 4,
            },
            {
                pattern:
                    /^\s*(from\s+[\w.]+\s+import|import\s+[\w.]+)/gm,
                weight: 3,
            },
            {
                pattern:
                    /^\s*(if|for|while|elif|else|try|except|with).*:\s*$/gm,
                weight: 2,
            },
            {
                pattern:
                    /\b(None|True|False|self|__name__)\b/g,
                weight: 2,
            },
        ],
    },

    bash: {
        extensions: ["sh", "bash", "zsh"],
        rules: [
            {
                pattern:
                    /^#!.*\b(bash|sh|zsh)\b/gm,
                weight: 10,
            },
            {
                pattern:
                    /^\s*(?:function\s+)?[A-Za-z_]\w*\s*(?:\(\s*\))?\s*\{/gm,
                weight: 5,
            },
            {
                pattern:
                    /^\s*local\s+[A-Za-z_]\w*(?:=|\s)/gm,
                weight: 4,
            },
            {
                pattern:
                    /\[\[.*\]\]|\$\{[^}]+\}|\$[1-9@#?]/g,
                weight: 4,
            },
            {
                pattern:
                    /^\s*(fi|then|do|done|esac)\s*$/gm,
                weight: 3,
            },
        ],
    },

    typescript: {
        extensions: ["ts", "tsx", "mts", "cts"],
        rules: [
            {
                pattern:
                    /\b(interface|type|enum|namespace)\s+\w+/g,
                weight: 5,
            },
            {
                pattern:
                    /\b(import|export)\s+type\b/g,
                weight: 5,
            },
            {
                pattern:
                    /\w+\s*:\s*(string|number|boolean|unknown|never|any|void)\b/g,
                weight: 3,
            },
            {
                pattern:
                    /\bas\s+(const|string|number|boolean|unknown|[A-Z]\w*)\b/g,
                weight: 3,
            },
            {
                pattern:
                    /\b(implements|keyof|readonly)\b/g,
                weight: 2,
            },
        ],
    },

    java: {
        extensions: ["java"],
        rules: [
            {
                pattern:
                    /\bpublic\s+(?:final\s+)?class\s+\w+/g,
                weight: 6,
            },
            {
                pattern:
                    /\bstatic\s+void\s+main\s*\(\s*String(?:\[\]|\.\.\.)/g,
                weight: 8,
            },
            {
                pattern:
                    /\bSystem\.(out|err)\.(print|println)/g,
                weight: 5,
            },
            {
                pattern:
                    /^\s*package\s+[\w.]+;/gm,
                weight: 5,
            },
            {
                pattern:
                    /^\s*import\s+(?:static\s+)?[\w.]+;/gm,
                weight: 3,
            },
        ],
    },

    csharp: {
        extensions: ["cs"],
        rules: [
            {
                pattern:
                    /^\s*using\s+(?:static\s+)?System(?:\.[\w.]+)?;/gm,
                weight: 6,
            },
            {
                pattern:
                    /\bnamespace\s+[\w.]+\s*[;{]/g,
                weight: 5,
            },
            {
                pattern:
                    /\bConsole\.(WriteLine|ReadLine)\s*\(/g,
                weight: 6,
            },
            {
                pattern:
                    /\b(public|private|internal)\s+(?:sealed\s+|static\s+)?class\s+\w+/g,
                weight: 3,
            },
            {
                pattern:
                    /\b(string|int|bool|decimal)\??\s+\w+\s*\{/g,
                weight: 3,
            },
        ],
    },

    cpp: {
        extensions: [
            "cpp",
            "cxx",
            "cc",
            "hpp",
            "hxx",
        ],
        rules: [
            {
                pattern:
                    /^\s*#include\s*<(iostream|vector|string|memory|algorithm|map)>/gm,
                weight: 6,
            },
            {
                pattern:
                    /\bstd::\w+/g,
                weight: 5,
            },
            {
                pattern:
                    /\b(cout|cin|cerr)\s*(<<|>>)/g,
                weight: 5,
            },
            {
                pattern:
                    /\b(namespace\s+\w+|using\s+namespace\s+std|template\s*<)/g,
                weight: 4,
            },
            {
                pattern:
                    /\b(vector|string|unique_ptr|shared_ptr)<[^>]+>/g,
                weight: 3,
            },
        ],
    },

    powershell: {
        extensions: ["ps1", "psm1"],
        rules: [
            {
                pattern:
                    /^\s*#requires\s+-version\b/gim,
                weight: 7,
            },
            {
                pattern:
                    /^\s*param\s*\(/gim,
                weight: 5,
            },
            {
                pattern:
                    /\b(Get|Set|New|Remove|Write|Invoke|Test)-[A-Z][\w-]+\b/g,
                weight: 4,
            },
            {
                pattern:
                    /\$[A-Za-z_]\w*\s*=/g,
                weight: 3,
            },
            {
                pattern:
                    /^\s*function\s+[A-Z]\w*-[A-Z]\w*\s*\{/gim,
                weight: 5,
            },
        ],
    },

    c: {
        extensions: ["c", "h"],
        rules: [
            {
                pattern:
                    /^\s*#include\s*<(stdio|stdlib|string|stdint|stdbool)\.h>/gm,
                weight: 6,
            },
            {
                pattern:
                    /\b(printf|scanf|malloc|calloc|realloc|free)\s*\(/g,
                weight: 4,
            },
            {
                pattern:
                    /\b(?:struct|typedef\s+struct)\s+\w+/g,
                weight: 3,
            },
            {
                pattern:
                    /\bint\s+main\s*\(/g,
                weight: 4,
            },
            {
                pattern:
                    /\b(char|int|long|size_t)\s*\*\s*\w+/g,
                weight: 2,
            },
        ],
    },

    php: {
        extensions: ["php"],
        rules: [
            {
                pattern: /<\?php\b/g,
                weight: 10,
            },
            {
                pattern:
                    /\$[A-Za-z_]\w*\s*(?:=|->)/g,
                weight: 3,
            },
            {
                pattern:
                    /\b(echo|require_once|include_once)\b/g,
                weight: 4,
            },
            {
                pattern:
                    /\bnamespace\s+[\w\\]+;/g,
                weight: 4,
            },
            {
                pattern:
                    /->\w+\s*\(/g,
                weight: 2,
            },
        ],
    },

    go: {
        extensions: ["go"],
        rules: [
            {
                pattern:
                    /^\s*package\s+\w+\s*$/gm,
                weight: 6,
            },
            {
                pattern:
                    /^\s*func\s+(?:\([^)]*\)\s*)?\w+\s*\(/gm,
                weight: 6,
            },
            {
                pattern:
                    /\b(fmt|errors|strings|sync)\.\w+\s*\(/g,
                weight: 4,
            },
            {
                pattern:
                    /\b(chan|defer|go)\s+/g,
                weight: 3,
            },
            {
                pattern:
                    /\w+\s*:=\s*/g,
                weight: 2,
            },
        ],
    },

    rust: {
        extensions: ["rs"],
        rules: [
            {
                pattern:
                    /^\s*(?:pub\s+)?fn\s+\w+\s*(?:<[^>]+>)?\s*\(/gm,
                weight: 6,
            },
            {
                pattern:
                    /\b(let\s+mut|impl|trait|match|crate)\b/g,
                weight: 3,
            },
            {
                pattern:
                    /\b(Option|Result|Vec|String)<[^>]+>/g,
                weight: 4,
            },
            {
                pattern:
                    /\b(println|format|vec)!\s*\(/g,
                weight: 5,
            },
            {
                pattern:
                    /&(?:mut\s+)?[A-Za-z_]\w*|\bself\b/g,
                weight: 2,
            },
        ],
    },

    kotlin: {
        extensions: ["kt", "kts"],
        rules: [
            {
                pattern:
                    /^\s*(?:data\s+|sealed\s+)?class\s+\w+/gm,
                weight: 5,
            },
            {
                pattern:
                    /^\s*fun\s+\w+\s*\([^)]*\)\s*(?::\s*[\w?<>.]+)?/gm,
                weight: 6,
            },
            {
                pattern:
                    /\b(val|var)\s+\w+\s*:\s*[A-Z]\w*/g,
                weight: 3,
            },
            {
                pattern:
                    /\b(println|mutableListOf|listOf|when)\s*[({]/g,
                weight: 4,
            },
            {
                pattern:
                    /\?\.|!!|\?:/g,
                weight: 2,
            },
        ],
    },

    lua: {
        extensions: ["lua"],
        rules: [
            {
                pattern:
                    /^\s*(?:local\s+)?function\s+[\w.:]+\s*\(/gm,
                weight: 6,
            },
            {
                pattern:
                    /^\s*local\s+\w+\s*=/gm,
                weight: 3,
            },
            {
                pattern:
                    /^\s*(?:if .* then|elseif .* then|for .* do|while .* do|end)\s*$/gm,
                weight: 3,
            },
            {
                pattern:
                    /\b(pairs|ipairs|require|print)\s*\(/g,
                weight: 3,
            },
            {
                pattern:
                    /--\[\[|--[^\n]*/g,
                weight: 2,
            },
        ],
    },

    assembly: {
        extensions: ["asm", "s"],
        rules: [
            {
                pattern:
                    /^\s*(?:section|segment)\s+\.(?:text|data|bss)\b/gim,
                weight: 7,
            },
            {
                pattern:
                    /^\s*(?:global|extern)\s+[_A-Za-z]\w*/gim,
                weight: 5,
            },
            {
                pattern:
                    /^\s*[A-Za-z_][\w.]*:\s*(?:;.*)?$/gm,
                weight: 3,
            },
            {
                pattern:
                    /^\s*(?:mov|lea|push|pop|call|ret|jmp|cmp|add|sub)\s+/gim,
                weight: 3,
            },
            {
                pattern:
                    /\b(eax|ebx|ecx|edx|rax|rbx|rsp|rbp)\b/gi,
                weight: 3,
            },
        ],
    },

    ruby: {
        extensions: ["rb"],
        rules: [
            {
                pattern:
                    /^\s*def\s+[a-z_]\w*[!?=]?\s*(?:\([^)]*\))?/gm,
                weight: 5,
            },
            {
                pattern:
                    /^\s*(?:class|module)\s+[A-Z]\w*/gm,
                weight: 5,
            },
            {
                pattern:
                    /^\s*(?:require|require_relative)\s+["']/gm,
                weight: 4,
            },
            {
                pattern:
                    /\b(puts|attr_reader|attr_accessor)\b/g,
                weight: 3,
            },
            {
                pattern:
                    /\bdo\s*\|[^|]*\||\.each\s+do\b/g,
                weight: 3,
            },
        ],
    },

    dart: {
        extensions: ["dart"],
        rules: [
            {
                pattern:
                    /^\s*import\s+["']dart:[^"']+["'];/gm,
                weight: 7,
            },
            {
                pattern:
                    /\b(Future|Stream|Widget|BuildContext)<[^>]+>/g,
                weight: 4,
            },
            {
                pattern:
                    /\bvoid\s+main\s*\(\s*\)/g,
                weight: 4,
            },
            {
                pattern:
                    /\b(final|late)\s+\w+\s*=/g,
                weight: 2,
            },
            {
                pattern:
                    /\b(print|runApp)\s*\(/g,
                weight: 3,
            },
        ],
    },

    swift: {
        extensions: ["swift"],
        rules: [
            {
                pattern:
                    /^\s*import\s+(Foundation|SwiftUI|UIKit)\b/gm,
                weight: 7,
            },
            {
                pattern:
                    /^\s*(func|struct|protocol|extension)\s+\w+/gm,
                weight: 4,
            },
            {
                pattern:
                    /\b(let|var)\s+\w+\s*:\s*[A-Z][\w?<>]*/g,
                weight: 3,
            },
            {
                pattern:
                    /\bguard\s+.+\s+else\s*\{/g,
                weight: 4,
            },
            {
                pattern:
                    /\b(print|fatalError)\s*\(/g,
                weight: 2,
            },
        ],
    },

    r: {
        extensions: ["r"],
        rules: [
            {
                pattern:
                    /\w+\s*<-\s*(?:function\s*\(|[^\n]+)/g,
                weight: 5,
            },
            {
                pattern:
                    /\b(library|require)\s*\([^)]+\)/g,
                weight: 4,
            },
            {
                pattern:
                    /\b(data\.frame|read\.csv|ggplot|lm|summary)\s*\(/g,
                weight: 4,
            },
            {
                pattern:
                    /\b(TRUE|FALSE|NULL|NA)\b/g,
                weight: 2,
            },
            {
                pattern:
                    /\b\w+\$\w+\b/g,
                weight: 2,
            },
        ],
    },

    groovy: {
        extensions: ["groovy", "gvy"],
        rules: [
            {
                pattern:
                    /^\s*(?:@Grab\([^)]*\)|import\s+groovy\.)/gm,
                weight: 7,
            },
            {
                pattern:
                    /\bdef\s+\w+\s*(?:=|\()/g,
                weight: 4,
            },
            {
                pattern:
                    /\b(println|each|collect|findAll)\s*(?:\(|\{)/g,
                weight: 3,
            },
            {
                pattern:
                    /\$\{[^}]+\}/g,
                weight: 2,
            },
            {
                pattern:
                    /\.with\s*\{/g,
                weight: 3,
            },
        ],
    },

    "visual-basic": {
        extensions: ["vb"],
        rules: [
            {
                pattern:
                    /^\s*Imports\s+System(?:\.[\w.]+)?/gim,
                weight: 7,
            },
            {
                pattern:
                    /^\s*Namespace\s+[\w.]+/gim,
                weight: 5,
            },
            {
                pattern:
                    /^\s*(?:Public|Private|Friend)?\s*(?:Class|Module|Interface)\s+\w+/gim,
                weight: 4,
            },
            {
                pattern:
                    /\bConsole\.(WriteLine|ReadLine)\s*\(/gi,
                weight: 6,
            },
            {
                pattern:
                    /^\s*End\s+(?:Sub|Function|Class|Module|Namespace)\s*$/gim,
                weight: 3,
            },
        ],
    },

    vba: {
        extensions: ["bas", "vba"],
        rules: [
            {
                pattern:
                    /^\s*Option\s+Explicit\s*$/gim,
                weight: 6,
            },
            {
                pattern:
                    /^\s*(?:Public\s+|Private\s+)?(?:Sub|Function)\s+\w+\s*\(/gim,
                weight: 4,
            },
            {
                pattern:
                    /^\s*Dim\s+\w+\s+As\s+\w+/gim,
                weight: 4,
            },
            {
                pattern:
                    /\b(Range|Cells|Worksheets|Workbook|MsgBox)\s*[.(]/gi,
                weight: 5,
            },
            {
                pattern:
                    /^\s*End\s+(?:Sub|Function|If)\s*$/gim,
                weight: 3,
            },
        ],
    },

    matlab: {
        extensions: ["m"],
        rules: [
            {
                pattern:
                    /^\s*function\s+(?:\[[^\]]+\]|\w+)\s*=\s*\w+\s*\(/gm,
                weight: 7,
            },
            {
                pattern:
                    /^\s*%[^\n]*/gm,
                weight: 2,
            },
            {
                pattern:
                    /\b(zeros|ones|linspace|plot|disp|fprintf)\s*\(/g,
                weight: 4,
            },
            {
                pattern:
                    /\b(end|elseif)\s*$/gm,
                weight: 2,
            },
            {
                pattern:
                    /\w+\s*\([^)]*,[^)]*\)\s*=/g,
                weight: 2,
            },
        ],
    },

    perl: {
        extensions: ["pl", "pm"],
        rules: [
            {
                pattern:
                    /^#!.*\bperl\b/gm,
                weight: 9,
            },
            {
                pattern:
                    /^\s*use\s+(?:strict|warnings|[A-Z]\w*(?:::\w+)*)\s*;/gm,
                weight: 5,
            },
            {
                pattern:
                    /\bmy\s+[$@%][A-Za-z_]\w*/g,
                weight: 5,
            },
            {
                pattern:
                    /[$@%][A-Za-z_]\w*\s*=/g,
                weight: 3,
            },
            {
                pattern:
                    /\b(print|say)\s+/g,
                weight: 2,
            },
        ],
    },

    gdscript: {
        extensions: ["gd"],
        rules: [
            {
                pattern:
                    /^\s*extends\s+(?:Node|Node2D|Node3D|Control|Resource)\b/gm,
                weight: 8,
            },
            {
                pattern:
                    /^\s*(?:@export\s+)?var\s+\w+(?:\s*:\s*\w+)?\s*=/gm,
                weight: 4,
            },
            {
                pattern:
                    /^\s*func\s+\w+\s*\([^)]*\)\s*(?:->\s*\w+)?\s*:/gm,
                weight: 6,
            },
            {
                pattern:
                    /^\s*(?:signal|class_name)\s+\w+/gm,
                weight: 5,
            },
            {
                pattern:
                    /\b(_ready|_process|preload|load)\s*\(/g,
                weight: 3,
            },
        ],
    },

    elixir: {
        extensions: ["ex", "exs"],
        rules: [
            {
                pattern:
                    /^\s*defmodule\s+[A-Z]\w*(?:\.[A-Z]\w*)*\s+do/gm,
                weight: 8,
            },
            {
                pattern:
                    /^\s*defp?\s+\w+[!?]?\s*(?:\([^)]*\))?\s+do/gm,
                weight: 5,
            },
            {
                pattern:
                    /\|>/g,
                weight: 3,
            },
            {
                pattern:
                    /\b(IO\.(?:puts|inspect)|Enum\.\w+)\s*\(/g,
                weight: 4,
            },
            {
                pattern:
                    /%[A-Z]\w*(?:\.[A-Z]\w*)*\{/g,
                weight: 3,
            },
        ],
    },

    scala: {
        extensions: ["scala", "sc"],
        rules: [
            {
                pattern:
                    /^\s*(?:case\s+)?(?:class|object|trait)\s+\w+/gm,
                weight: 5,
            },
            {
                pattern:
                    /\bdef\s+\w+\s*(?:\[[^\]]+\])?\s*\([^)]*\)\s*:/g,
                weight: 5,
            },
            {
                pattern:
                    /\b(val|var)\s+\w+\s*:\s*[A-Z]\w*/g,
                weight: 3,
            },
            {
                pattern:
                    /\b(Option|Some|None|Future|List)\s*[[(]/g,
                weight: 3,
            },
            {
                pattern:
                    /\bmatch\s*\{|=>/g,
                weight: 2,
            },
        ],
    },

    delphi: {
        extensions: ["pas", "dpr"],
        rules: [
            {
                pattern:
                    /^\s*(?:program|unit)\s+\w+\s*;/gim,
                weight: 8,
            },
            {
                pattern:
                    /^\s*(?:interface|implementation|uses)\s*$/gim,
                weight: 5,
            },
            {
                pattern:
                    /^\s*(?:procedure|function)\s+\w+(?:\.\w+)?/gim,
                weight: 5,
            },
            {
                pattern:
                    /\b(begin|end\.)\b/gi,
                weight: 3,
            },
            {
                pattern:
                    /:=/g,
                weight: 2,
            },
        ],
    },

    lisp: {
        extensions: ["lisp", "lsp", "cl"],
        rules: [
            {
                pattern:
                    /\((defun|defmacro|defvar|defparameter)\s+[\w*-]+/gi,
                weight: 7,
            },
            {
                pattern:
                    /\((let\*?|lambda|cond|progn|loop)\b/gi,
                weight: 4,
            },
            {
                pattern:
                    /\((car|cdr|cons|format|print)\b/gi,
                weight: 3,
            },
            {
                pattern:
                    /'[()]|#'\w+/g,
                weight: 2,
            },
            {
                pattern:
                    /^\s*;{1,3}[^\n]*/gm,
                weight: 2,
            },
        ],
    },

    micropython: {
        extensions: ["py"],
        rules: [
            {
                pattern:
                    /^\s*(?:from|import)\s+(?:machine|micropython|utime|network|ujson)\b/gm,
                weight: 8,
            },
            {
                pattern:
                    /\b(Pin|PWM|ADC|I2C|SPI|Timer)\s*\(/g,
                weight: 6,
            },
            {
                pattern:
                    /\b(sleep_ms|ticks_ms|const)\s*\(/g,
                weight: 4,
            },
            {
                pattern:
                    /@micropython\.(native|viper|asm_thumb)\b/g,
                weight: 7,
            },
        ],
    },

    zig: {
        extensions: ["zig"],
        rules: [
            {
                pattern:
                    /\bconst\s+std\s*=\s*@import\s*\(["']std["']\)/g,
                weight: 9,
            },
            {
                pattern:
                    /^\s*pub\s+fn\s+\w+\s*\([^)]*\)\s*[^{]*\{/gm,
                weight: 6,
            },
            {
                pattern:
                    /\b(var|const)\s+\w+\s*:\s*[?[\]*]?\w+/g,
                weight: 3,
            },
            {
                pattern:
                    /\b(defer|errdefer|comptime|unreachable)\b/g,
                weight: 3,
            },
            {
                pattern:
                    /@[A-Za-z_]\w*\s*\(/g,
                weight: 4,
            },
        ],
    },

    erlang: {
        extensions: ["erl", "hrl"],
        rules: [
            {
                pattern:
                    /^\s*-(module|export|behaviour|record)\s*\(/gm,
                weight: 8,
            },
            {
                pattern:
                    /^\s*[a-z]\w*\s*\([^)]*\)\s*->/gm,
                weight: 6,
            },
            {
                pattern:
                    /\b(receive|after|spawn|self)\b/g,
                weight: 3,
            },
            {
                pattern:
                    /\{(ok|error),\s*[^}]+\}/g,
                weight: 3,
            },
            {
                pattern:
                    /\b[A-Z][A-Za-z0-9_]*\s*=/g,
                weight: 2,
            },
        ],
    },

    fortran: {
        extensions: ["f", "f90", "f95"],
        rules: [
            {
                pattern:
                    /^\s*program\s+\w+/gim,
                weight: 8,
            },
            {
                pattern:
                    /^\s*implicit\s+none\s*$/gim,
                weight: 6,
            },
            {
                pattern:
                    /^\s*(?:integer|real|logical|character)(?:\([^)]*\))?\s*(?:::)?\s+\w+/gim,
                weight: 4,
            },
            {
                pattern:
                    /^\s*(?:subroutine|function)\s+\w+\s*\(/gim,
                weight: 5,
            },
            {
                pattern:
                    /^\s*end\s+(?:program|subroutine|function|do|if)\b/gim,
                weight: 3,
            },
        ],
    },

    ada: {
        extensions: ["adb", "ads"],
        rules: [
            {
                pattern:
                    /^\s*with\s+Ada(?:\.[\w.]+)?\s*;/gim,
                weight: 8,
            },
            {
                pattern:
                    /^\s*(?:procedure|function|package)\s+\w+/gim,
                weight: 5,
            },
            {
                pattern:
                    /\b(is|begin)\s*$/gim,
                weight: 3,
            },
            {
                pattern:
                    /^\s*end\s+\w+\s*;/gim,
                weight: 4,
            },
            {
                pattern:
                    /:\s*(Integer|String|Boolean|Natural)\b/gi,
                weight: 3,
            },
        ],
    },

    fsharp: {
        extensions: ["fs", "fsx"],
        rules: [
            {
                pattern:
                    /^\s*(?:open|module|namespace)\s+[A-Z][\w.]*/gm,
                weight: 5,
            },
            {
                pattern:
                    /^\s*let\s+(?:rec\s+)?\w+\s+[^=]*=/gm,
                weight: 5,
            },
            {
                pattern:
                    /\bmatch\s+.+\s+with\b/g,
                weight: 4,
            },
            {
                pattern:
                    /\|>\s*\w+|<\|/g,
                weight: 3,
            },
            {
                pattern:
                    /\b(printfn|async)\b/g,
                weight: 3,
            },
        ],
    },

    ocaml: {
        extensions: ["ml", "mli"],
        rules: [
            {
                pattern:
                    /^\s*let\s+(?:rec\s+)?[a-z_]\w+\s+[^=]*=/gm,
                weight: 5,
            },
            {
                pattern:
                    /\bmatch\s+.+\s+with\b/g,
                weight: 4,
            },
            {
                pattern:
                    /^\s*module\s+[A-Z]\w*\s*=\s*(?:struct|functor)/gm,
                weight: 6,
            },
            {
                pattern:
                    /;;\s*$/gm,
                weight: 3,
            },
            {
                pattern:
                    /\b(Some|None)\s+\w+/g,
                weight: 2,
            },
        ],
    },

    gleam: {
        extensions: ["gleam"],
        rules: [
            {
                pattern:
                    /^\s*import\s+gleam\/[\w/{}., ]+/gm,
                weight: 8,
            },
            {
                pattern:
                    /^\s*pub\s+fn\s+\w+\s*\([^)]*\)\s*(?:->\s*[^{]+)?\{/gm,
                weight: 7,
            },
            {
                pattern:
                    /^\s*pub\s+type\s+\w+/gm,
                weight: 6,
            },
            {
                pattern:
                    /\buse\s+\w+\s*<-/g,
                weight: 5,
            },
            {
                pattern:
                    /\bcase\s+.+\s*\{/g,
                weight: 3,
            },
        ],
    },

    prolog: {
        extensions: ["pro", "prolog", "pl"],
        rules: [
            {
                pattern:
                    /^\s*:-(?:\s*)(module|use_module|dynamic|initialization)\s*\(/gm,
                weight: 8,
            },
            {
                pattern:
                    /^\s*[a-z]\w*\s*\([^)]*\)\s*:-/gm,
                weight: 6,
            },
            {
                pattern:
                    /^\s*[a-z]\w*\s*\([^)]*\)\s*\.\s*$/gm,
                weight: 3,
            },
            {
                pattern:
                    /\b(is|not|fail|true)\b|\\\+/g,
                weight: 2,
            },
            {
                pattern:
                    /\b[A-Z_]\w*\b/g,
                weight: 1,
            },
        ],
    },

    cobol: {
        extensions: ["cob", "cbl"],
        rules: [
            {
                pattern:
                    /^\s*(IDENTIFICATION|ENVIRONMENT|DATA|PROCEDURE)\s+DIVISION\./gim,
                weight: 9,
            },
            {
                pattern:
                    /^\s*(PROGRAM-ID|AUTHOR|WORKING-STORAGE)\./gim,
                weight: 6,
            },
            {
                pattern:
                    /\bPIC\s+[X9S][X9S()V+-]*/gi,
                weight: 5,
            },
            {
                pattern:
                    /^\s*(MOVE|PERFORM|DISPLAY|ACCEPT|COMPUTE)\s+/gim,
                weight: 4,
            },
            {
                pattern:
                    /^\s*(STOP\s+RUN|END-PROGRAM)\b/gim,
                weight: 5,
            },
        ],
    },

    mojo: {
        extensions: ["mojo", "🔥"],
        rules: [
            {
                pattern:
                    /^\s*fn\s+main\s*\(\s*\)\s*(?:raises\s*)?:/gm,
                weight: 9,
            },
            {
                pattern:
                    /^\s*(?:fn|struct)\s+\w+/gm,
                weight: 5,
            },
            {
                pattern:
                    /^\s*(?:var|let)\s+\w+\s*:\s*[A-Z]\w*/gm,
                weight: 4,
            },
            {
                pattern:
                    /@(value|register_passable|parameter)\b/g,
                weight: 5,
            },
            {
                pattern:
                    /\b(SIMD|DType|DynamicVector)\b/g,
                weight: 4,
            },
        ],
    },

    json: {
        extensions: ["json"],
        rules: [
            {
                pattern:
                    /^\s*"[^"]+"\s*:/gm,
                weight: 3,
            },
        ],
    },
};

export const detectCodeLanguage = (
    code: string,
    fileName = "",
): LanguageDetection => {
    const trimmedCode = code.trim();

    if (!trimmedCode) {
        return {
            language: "unknown",
            confidence: "low",
            score: 0,
        };
    }

    // Valid JSON can be identified accurately without guessing
    if (
        trimmedCode.startsWith("{") ||
        trimmedCode.startsWith("[")
    ) {
        try {
            JSON.parse(trimmedCode);

            return {
                language: "json",
                confidence: "high",
                score: 20,
            };
        } catch {
            // Continue because other languages can start with braces
        }
    }

    const extension =
        fileName.split(".").pop()?.toLowerCase() ?? "";

    const scores = {} as Record<
        DetectableLanguage,
        number
    >;

    // Calculate one score for every supported language
    for (const language of SUPPORTED_LANGUAGES) {
        const definition =
            languageDefinitions[language];

        let score = 0;

        // File extensions are stronger than one syntax signal
        if (
            extension &&
            definition.extensions.includes(extension)
        ) {
            score += 6;
        }

        // Several different signals create stronger confidence
        for (const rule of definition.rules) {
            score +=
                countMatches(code, rule.pattern) *
                rule.weight;
        }

        scores[language] = score;
    }

    const sortedScores = Object.entries(scores).sort(
        ([, firstScore], [, secondScore]) =>
            secondScore - firstScore,
    ) as Array<[DetectableLanguage, number]>;

    const [bestLanguage, bestScore] =
        sortedScores[0];

    const secondScore =
        sortedScores[1]?.[1] ?? 0;

    const scoreDifference =
        bestScore - secondScore;

    // Very low scores are probably prose or unknown code
    if (bestScore < 4) {
        return {
            language: "unknown",
            confidence: "low",
            score: bestScore,
        };
    }

    // Exact ties mean the evidence is too ambiguous
    if (
        bestScore === secondScore &&
        bestScore < 10
    ) {
        return {
            language: "unknown",
            confidence: "low",
            score: bestScore,
        };
    }

    let confidence: LanguageDetection["confidence"] =
        "low";

    if (
        bestScore >= 12 &&
        scoreDifference >= 4
    ) {
        confidence = "high"
    } else if (
        bestScore >= 8 &&
        scoreDifference >= 2
    ) {
        confidence = "medium"
    }

    return {
        language: bestLanguage,
        confidence,
        score: bestScore,
    };
};


// Check whether brackets, braces, and parentheses close correctly
const hasBalancedDelimiters = (code: string): boolean => {
    const structuralCode = code
        // Ignore quoted strings and template strings
        .replace(
            /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/gs,
            "",
        )
        // Ignore common block and line comments
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/\/\/.*$|#.*$|--\s.*$/gm, "");

    const expectedClosingCharacter: Record<string, string> = {
        "(": ")",
        "[": "]",
        "{": "}",
    };

    const openingCharacters = Object.keys(
        expectedClosingCharacter,
    );

    const closingCharacters = Object.values(
        expectedClosingCharacter,
    );

    const stack: string[] = [];

    for (const character of structuralCode) {
        if (openingCharacters.includes(character)) {
            stack.push(character);
            continue;
        }

        if (!closingCharacters.includes(character)) {
            continue;
        }

        const lastOpeningCharacter = stack.pop();

        if (
            !lastOpeningCharacter ||
            expectedClosingCharacter[lastOpeningCharacter] !== character
        ) {
            return false;
        }
    }

    return stack.length === 0;
};

export const validateCodeInput = (
    code: string,
    fileName = "",
): CodeValidation => {
    const trimmedCode = code.trim()

    // Normalize line endings and ignore empty lines after the source
    const normalizedCode = code
        .replace(/\r\n/g, "\n")
        .replace(/\n+$/, "")

    const lineCount = normalizedCode
        ? normalizedCode.split("\n").length
        : 0

    if (!trimmedCode) {
        return {
            valid: false,
            reason: "Enter or upload source code",
            language: "unknown",
            confidence: "low",
            score: 0,
            lineCount,
        };
    }

    const detection =
        detectCodeLanguage(code, fileName);

    // The project requires between 100 and 500 lines
    if (lineCount < CODE_INPUT_LIMITS.minimum) {
        return {
            valid: false,
            reason:
                "Code must contain at least 100 lines",
            ...detection,
            lineCount,
        };
    }

    if (lineCount > CODE_INPUT_LIMITS.maximum) {
        return {
            valid: false,
            reason:
                "Code cannot contain more than 500 lines",
            ...detection,
            lineCount,
        };
    }

    if (detection.language === "unknown") {
        return {
            valid: false,
            reason:
                "The text does not look like supported source code",
            ...detection,
            lineCount,
        };
    }

    // JSON has a reliable built-in syntax validator
    if (detection.language === "json") {
        try {
            JSON.parse(trimmedCode);
        } catch {
            return {
                valid: false,
                reason: "The JSON syntax is invalid",
                ...detection,
                lineCount,
            };
        }
    }

    if (!hasBalancedDelimiters(code)) {
        return {
            valid: false,
            reason:
                "The code appears incomplete because a bracket, brace, or parenthesis is not closed",
            ...detection,
            lineCount,
        };
    }

    const nonEmptyLines = code
        .split(/\r?\n/)
        .filter((line) => line.trim());

    // Recognize common syntax across the supported languages
    const codeLikeLinePattern =
        /[{}()[\];=]|^\s*#!|^\s*<\?(?:php)?|^\s*<\/?[a-z][^>]*>|^\s*(?:def|class|function|func|fn|sub|procedure|program|module|namespace|package|const|let|var|val|dim|import|from|using|use|with|public|private|interface|type|struct|trait|impl|if|elif|elseif|else|for|while|match|case|select|insert|update|delete|create|return|try|catch|begin|end|local|param|extends|signal|IDENTIFICATION\s+DIVISION|DATA\s+DIVISION|PROCEDURE\s+DIVISION)\b|^\s*(?:[.#][\w-]+|:root)\s*\{/i;

    const codeLikeLines =
        nonEmptyLines.filter((line) =>
            codeLikeLinePattern.test(line),
        ).length;

    const minimumCodeLines = Math.max(
        3,
        Math.ceil(nonEmptyLines.length * 0.1),
    );

    if (codeLikeLines < minimumCodeLines) {
        return {
            valid: false,
            reason:
                "The input contains too little recognizable code",
            ...detection,
            lineCount,
        };
    }

    return {
        valid: true,
        reason: "Ready for analysis",
        ...detection,
        lineCount,
    };
};
