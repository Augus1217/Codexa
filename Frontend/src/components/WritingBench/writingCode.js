import Prism from "prismjs";
import { normalizeLanguage } from "./prismHelper";

export const writingCodeLanguages = [
    ["", "Auto"],
    ["plaintext", "Plain text"],
    ["c", "C"],
    ["cpp", "C++"],
    ["java", "Java"],
    ["javascript", "JavaScript"],
    ["typescript", "TypeScript"],
    ["python", "Python"],
    ["bash", "Shell"],
    ["sql", "SQL"],
    ["json", "JSON"],
    ["markup", "HTML / XML"],
    ["css", "CSS"],
    ["go", "Go"],
    ["rust", "Rust"],
    ["yaml", "YAML"],
];

function detectLanguage(code) {
    if (/^\s*(?:package|import)\s+[\w.]+\s*;|\b(?:public\s+class|System\.out)\b/m.test(code)) return "java";
    if (/\bstd::|^\s*#include\s*<iostream>/m.test(code)) return "cpp";
    if (/^\s*#include\b|\b(?:int|float|double|char|void|struct)\s+\w+\s*(?:[=(;[,]|$)/m.test(code)) return "c";
    if (/^\s*(?:def |from \S+ import |import \w+\s*$)|^\s*(?:for|if|while)\b[^\n]+:\s*$/m.test(code)) return "python";
    if (/^\s*(?:SELECT\b.*\bFROM|INSERT\s+INTO|CREATE\s+TABLE)/im.test(code)) return "sql";
    if (/^\s*[\[{]\s*"[^"]+"\s*:/.test(code)) return "json";
    if (/^\s*<(?:!DOCTYPE|[\w-]+[\s/>])/i.test(code)) return "markup";
    return "javascript";
}

export function writingCodeLineNumbers(code) {
    return String(code ?? "").split("\n").map((_, index) => index + 1).join("\n");
}

const ASSIGNMENT_LANGUAGES = new Set(["c", "cpp", "java", "javascript", "typescript", "jsx", "tsx", "python", "go", "rust"]);

export function writingCodeTokens(code, preferredLanguage) {
    const source = String(code ?? "");
    const language = normalizeLanguage(preferredLanguage || detectLanguage(source));
    const grammar = Prism.languages[language];
    const runs = [];

    function append(tokens, kind) {
        if (typeof tokens === "string") {
            if (tokens) runs.push({ text: tokens, kind });
        } else if (Array.isArray(tokens)) {
            for (const token of tokens) append(token, kind);
        } else if (tokens && typeof tokens === "object") {
            append(tokens.content, tokens.type);
        }
    }

    try {
        append(grammar ? Prism.tokenize(source, grammar) : source);
    } catch {
        return [{ text: source }];
    }
    if (!ASSIGNMENT_LANGUAGES.has(language)) return runs;

    const assignment = /\s*(?::=|[+*/%\-]?=(?!=|>))/y;
    let offset = 0;
    return runs.flatMap((run) => {
        const start = offset;
        offset += run.text.length;
        if (run.kind) return [run];

        const result = [];
        let cursor = 0;
        for (const match of run.text.matchAll(/[A-Za-z_$][\w$]*/g)) {
            const index = match.index;
            const end = index + match[0].length;
            assignment.lastIndex = start + end;
            if (!assignment.test(source)) continue;
            if (index > cursor) result.push({ text: run.text.slice(cursor, index) });
            result.push({ text: match[0], kind: "variable" });
            cursor = end;
        }
        if (cursor < run.text.length) result.push({ text: run.text.slice(cursor) });
        return result;
    });
}
