export const WRITING_BLOCKS = [
    "paragraph",
    "heading",
    "codeBlock",
    "blockquote",
    "bulletList",
    "orderedList",
    "checklist",
    "callout",
    "disclosure",
    "table",
    "horizontalRule",
];

export const WRITING_INLINE = ["text", "hardBreak", "dateStamp"];
export const WRITING_MARKS = ["bold", "italic", "strike", "underline", "code"];

/**
 * Returns true if a WritingBench AST contains meaningful visible content.
 */
export function hasWritingContentNode(node) {
    if (!node || typeof node !== "object") return false;
    if (typeof node.text === "string" && node.text.trim().length > 0) return true;
    if (node.type === "horizontalRule" || node.type === "dateStamp" || node.type === "table") return true;
    return Array.isArray(node.content) && node.content.some((child) => hasWritingContentNode(child));
}

function readInlineText(node) {
    if (node.type === "text") return node.text ?? "";
    if (node.type === "hardBreak") return "\n";
    if (node.type === "dateStamp") {
        const label = typeof node.attrs?.label === "string" ? node.attrs.label : "";
        const date = typeof node.attrs?.date === "string" ? node.attrs.date : "";
        return label || date;
    }
    if (!Array.isArray(node.content)) return "";
    return node.content.map(readInlineText).join("");
}

/**
 * Extracts normalized plain text from a WritingBench JSON AST for length checks,
 * search snippets, cards, meta tags, and non-rich fallback consumers.
 */
export function extractWritingPlainText(node) {
    if (!node || typeof node !== "object") return "";
    const blocks = [];

    function walk(entry) {
        if (!entry || typeof entry !== "object") return;
        const type = entry.type ?? "";
        if (type === "paragraph" || type === "heading" || type === "disclosureTitle") {
            const line = readInlineText(entry).trimEnd();
            if (line) blocks.push(line);
            return;
        }
        if (type === "codeBlock") {
            const code = (entry.content ?? []).map((child) => child.text ?? "").join("").trimEnd();
            if (code) blocks.push(code);
            return;
        }
        if (type === "tableRow") {
            const cells = (entry.content ?? [])
                .map((cell) => extractWritingPlainText(cell).replace(/\s*\n+\s*/g, " ").trim())
                .filter(Boolean);
            if (cells.length > 0) blocks.push(cells.join(" | "));
            return;
        }
        if (Array.isArray(entry.content)) {
            for (const child of entry.content) walk(child);
        }
    }

    walk(node);
    return blocks.join("\n").trim();
}
