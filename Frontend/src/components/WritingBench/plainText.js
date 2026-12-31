import { markdownToWritingDocument } from "./markdownToWriting";
import { extractWritingPlainText } from "./writingContent";

/**
 * Converts a WritingBench markdown description/about string into clean plain text
 * suitable for compact card snippets, meta tags, and search matching.
 */
export function writingToPlainText(value) {
    const raw = String(value ?? "");
    if (!raw.trim()) return "";
    return extractWritingPlainText(markdownToWritingDocument(raw)).replace(/\s+/g, " ").trim();
}
