import Prism from "prismjs";

import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-tsx";
import "prismjs/components/prism-python";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";
import "prismjs/components/prism-java";
import "prismjs/components/prism-markup";
import "prismjs/components/prism-css";
import "prismjs/components/prism-json";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-yaml";
import "prismjs/components/prism-markdown";
import "prismjs/components/prism-docker";
import "prismjs/components/prism-go";
import "prismjs/components/prism-rust";
import "prismjs/components/prism-diff";

/**
 * Normalizes language aliases to supported Prism grammar identifiers.
 */
export function normalizeLanguage(lang) {
    if (!lang) return "plaintext";
    const l = String(lang).toLowerCase().trim();

    switch (l) {
        case "js":
            return "javascript";
        case "ts":
            return "typescript";
        case "jsx":
            return "jsx";
        case "tsx":
            return "tsx";
        case "py":
        case "python3":
            return "python";
        case "sh":
        case "shell":
        case "zsh":
            return "bash";
        case "yml":
            return "yaml";
        case "dockerfile":
            return "docker";
        case "golang":
            return "go";
        case "rs":
            return "rust";
        case "c++":
            return "cpp";
        case "h":
            return "c";
        case "hpp":
            return "cpp";
        case "html":
        case "xml":
        case "svg":
            return "markup";
        case "md":
            return "markdown";
        default:
            return Prism.languages[l] ? l : "plaintext";
    }
}
