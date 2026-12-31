import { hasWritingContentNode } from "./writingContent";

function textNode(text, marks) {
    const clean = text.replace(/\0/g, "");
    if (!clean) return null;
    return marks && marks.length > 0
        ? { type: "text", text: clean, marks: [...marks] }
        : { type: "text", text: clean };
}

function sameMarks(a, b) {
    if (!a?.length && !b?.length) return true;
    if (!a || !b || a.length !== b.length) return false;
    return a.every((m, idx) => m.type === b[idx]?.type);
}

function compactInlines(nodes) {
    const merged = [];
    for (const node of nodes) {
        if (!node) continue;
        if (node.type === "text" && node.text) {
            const prev = merged[merged.length - 1];
            if (prev?.type === "text" && prev.text && sameMarks(prev.marks, node.marks)) {
                prev.text += node.text;
                continue;
            }
        }
        merged.push(node);
    }
    return merged;
}

function withMark(marks, next) {
    return marks.some((m) => m.type === next.type) ? marks : [...marks, next];
}

function findClosingDelimiter(input, fromIndex, delimiter) {
    let idx = fromIndex;
    while (idx < input.length) {
        if (input[idx] === "\\") {
            idx += 2;
            continue;
        }
        if (input.startsWith(delimiter, idx)) {
            if (delimiter === "_" && idx + 1 < input.length && /[A-Za-z0-9]/.test(input[idx + 1])) {
                idx += 1;
                continue;
            }
            return idx;
        }
        idx += 1;
    }
    return -1;
}

/**
 * Parses inline markdown syntax into TipTap inline nodes compatible with WritingBench.
 */
export function parseInlineMarkdown(input, activeMarks = []) {
    const clean = String(input ?? "").replace(/\0/g, "");
    const out = [];
    let buffer = "";
    let i = 0;

    const flush = () => {
        if (buffer) {
            out.push(textNode(buffer, activeMarks));
            buffer = "";
        }
    };

    while (i < clean.length) {
        const ch = clean[i];

        if (ch === "\\" && i + 1 < clean.length && /[\\`*_{}[\]()#+\-.!|<>~]/.test(clean[i + 1])) {
            buffer += clean[i + 1];
            i += 2;
            continue;
        }

        if (/^<br\s*\/?>/i.test(clean.slice(i))) {
            const match = clean.slice(i).match(/^<br\s*\/?>/i);
            flush();
            out.push({ type: "hardBreak" });
            i += match[0].length;
            continue;
        }

        if (clean.slice(i, i + 6).toLowerCase() === "<time ") {
            const timeMatch = clean.slice(i).match(/^<time\b[^>]*datetime="([^"]*)"[^>]*>([^<]*)<\/time>/i);
            if (timeMatch) {
                flush();
                out.push({
                    type: "dateStamp",
                    attrs: {
                        date: timeMatch[1].slice(0, 80),
                        label: (timeMatch[2] || timeMatch[1]).slice(0, 80),
                    },
                });
                i += timeMatch[0].length;
                continue;
            }
        }

        if (clean.slice(i, i + 3).toLowerCase() === "<u>") {
            const closeIdx = clean.toLowerCase().indexOf("</u>", i + 3);
            if (closeIdx > i + 3) {
                flush();
                out.push(...parseInlineMarkdown(clean.slice(i + 3, closeIdx), withMark(activeMarks, { type: "underline" })));
                i = closeIdx + 4;
                continue;
            }
        }

        if (ch === "`") {
            let ticks = 1;
            while (clean[i + ticks] === "`") ticks += 1;
            const fence = "`".repeat(ticks);
            const closeIdx = clean.indexOf(fence, i + ticks);
            if (closeIdx > i + ticks) {
                const codeText = clean.slice(i + ticks, closeIdx).trim();
                if (codeText) {
                    flush();
                    out.push(textNode(codeText, withMark(activeMarks, { type: "code" })));
                    i = closeIdx + ticks;
                    continue;
                }
            }
        }

        if (clean.startsWith("![", i)) {
            const mid = clean.indexOf("](", i + 2);
            const end = mid > -1 ? clean.indexOf(")", mid + 2) : -1;
            if (mid > -1 && end > mid) {
                const alt = clean.slice(i + 2, mid).trim();
                flush();
                if (alt) out.push(textNode(alt, activeMarks));
                i = end + 1;
                continue;
            }
        }

        if (ch === "[") {
            const mid = clean.indexOf("](", i + 1);
            const end = mid > -1 ? clean.indexOf(")", mid + 2) : -1;
            if (mid > -1 && end > mid) {
                const label = clean.slice(i + 1, mid).trim();
                const href = clean.slice(mid + 2, end).trim();
                flush();
                if (label) out.push(...parseInlineMarkdown(label, activeMarks));
                if (href && !href.startsWith("#") && !label.toLowerCase().includes(href.replace(/^https?:\/\//i, "").toLowerCase())) {
                    out.push(textNode(` (${href})`, activeMarks));
                } else if (!label && href) {
                    out.push(textNode(href, activeMarks));
                }
                i = end + 1;
                continue;
            }
        }

        if (clean.startsWith("**", i) || clean.startsWith("__", i)) {
            const marker = clean.slice(i, i + 2);
            const closeIdx = findClosingDelimiter(clean, i + 2, marker);
            if (closeIdx > i + 2) {
                flush();
                out.push(...parseInlineMarkdown(clean.slice(i + 2, closeIdx), withMark(activeMarks, { type: "bold" })));
                i = closeIdx + 2;
                continue;
            }
        }

        if (clean.startsWith("~~", i)) {
            const closeIdx = findClosingDelimiter(clean, i + 2, "~~");
            if (closeIdx > i + 2) {
                flush();
                out.push(...parseInlineMarkdown(clean.slice(i + 2, closeIdx), withMark(activeMarks, { type: "strike" })));
                i = closeIdx + 2;
                continue;
            }
        }

        if ((ch === "*" || (ch === "_" && (i === 0 || !/[A-Za-z0-9]/.test(clean[i - 1])))) && clean[i + 1] !== " ") {
            const closeIdx = findClosingDelimiter(clean, i + 1, ch);
            if (closeIdx > i + 1 && clean[closeIdx - 1] !== " ") {
                flush();
                out.push(...parseInlineMarkdown(clean.slice(i + 1, closeIdx), withMark(activeMarks, { type: "italic" })));
                i = closeIdx + 1;
                continue;
            }
        }

        buffer += ch;
        i += 1;
    }

    flush();
    return compactInlines(out);
}

function paragraphFromLines(lines) {
    const out = [];
    lines.forEach((rawLine, index) => {
        const line = rawLine.replace(/ {2,}$/, "");
        if (index > 0) out.push({ type: "hardBreak" });
        out.push(...parseInlineMarkdown(line));
    });
    const content = compactInlines(out);
    return content.length > 0 ? { type: "paragraph", content } : { type: "paragraph" };
}

function splitTableRow(line) {
    let raw = line.trim();
    if (raw.startsWith("|")) raw = raw.slice(1);
    if (raw.endsWith("|") && !raw.endsWith("\\|")) raw = raw.slice(0, -1);

    const cells = [];
    let current = "";
    let inCode = false;
    for (let i = 0; i < raw.length; i++) {
        const ch = raw[i];
        if (ch === "\\" && raw[i + 1] === "|") {
            current += "|";
            i += 1;
            continue;
        }
        if (ch === "`") {
            inCode = !inCode;
            current += ch;
            continue;
        }
        if (ch === "|" && !inCode) {
            cells.push(current.trim());
            current = "";
            continue;
        }
        current += ch;
    }
    cells.push(current.trim());
    return cells;
}

const TABLE_SEPARATOR_RE = /^\s*\|?(?:\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?\s*$/;
const HR_RE = /^\s*([-*_])(?:\s*\1){2,}\s*$/;
const HEADING_RE = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;
const FENCE_RE = /^\s{0,3}(```+|~~~+)\s*([^\s`~]*).*$/;
const TASK_RE = /^(\s*)[-*+]\s+\[([ xX])\]\s+(.*)$/;
const BULLET_RE = /^(\s*)[-*+]\s+(.*)$/;
const ORDERED_RE = /^(\s*)(\d+)\.\s+(.*)$/;
const DETAILS_OPEN_RE = /^\s*<details\b[^>]*>\s*$/i;
const QUOTE_RE = /^\s{0,3}>\s?(.*)$/;
const ALERT_RE = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(.*)$/i;

function isTableStart(lines, index) {
    if (index + 1 >= lines.length) return false;
    const header = lines[index];
    const sep = lines[index + 1];
    return header.includes("|") && TABLE_SEPARATOR_RE.test(sep);
}

function listMarkerKind(line) {
    const task = line.match(TASK_RE);
    if (task) {
        return { kind: "task", indent: task[1].length, checked: task[2].toLowerCase() === "x", body: task[3] };
    }
    const bullet = line.match(BULLET_RE);
    if (bullet) {
        return { kind: "bullet", indent: bullet[1].length, body: bullet[2] };
    }
    const ordered = line.match(ORDERED_RE);
    if (ordered) {
        return { kind: "ordered", indent: ordered[1].length, start: Math.max(1, Number.parseInt(ordered[2], 10) || 1), body: ordered[3] };
    }
    return null;
}

function isBlockStarter(lines, index) {
    const line = lines[index];
    if (!line.trim()) return true;
    if (FENCE_RE.test(line) || HEADING_RE.test(line) || HR_RE.test(line) || DETAILS_OPEN_RE.test(line) || QUOTE_RE.test(line)) {
        return true;
    }
    if (isTableStart(lines, index)) return true;
    if (listMarkerKind(line)) return true;
    return false;
}

function parseList(lines, startIndex) {
    const first = listMarkerKind(lines[startIndex]);
    const baseIndent = first.indent;
    const kind = first.kind;
    const items = [];
    let i = startIndex;

    while (i < lines.length) {
        const line = lines[i];
        const marker = listMarkerKind(line);
        if (!marker || marker.indent < baseIndent || (marker.indent === baseIndent && marker.kind !== kind)) {
            break;
        }
        if (marker.indent > baseIndent) {
            break;
        }

        const itemLines = [marker.body];
        i += 1;

        const nestedBlocks = [];
        while (i < lines.length) {
            const nextLine = lines[i];
            if (!nextLine.trim()) {
                if (i + 1 < lines.length && lines[i + 1].match(/^(\s*)/)[1].length > baseIndent) {
                    i += 1;
                    continue;
                }
                break;
            }

            const nextMarker = listMarkerKind(nextLine);
            if (nextMarker && nextMarker.indent <= baseIndent) break;

            const nextIndent = nextLine.match(/^(\s*)/)[1].length;
            if (nextMarker && nextMarker.indent > baseIndent) {
                const nested = parseList(lines, i);
                nestedBlocks.push(nested.node);
                i = nested.nextIndex;
                continue;
            }

            if (nextIndent > baseIndent && !isBlockStarter([nextLine.trimStart()], 0)) {
                itemLines.push(nextLine.trimStart());
                i += 1;
                continue;
            }

            if (nextIndent === 0 && !isBlockStarter(lines, i)) {
                itemLines.push(nextLine);
                i += 1;
                continue;
            }

            break;
        }

        const firstPara = paragraphFromLines(itemLines);
        if (kind === "task") {
            items.push({
                type: "checkItem",
                attrs: { checked: Boolean(marker.checked) },
                content: [firstPara, ...nestedBlocks],
            });
        } else {
            items.push({
                type: "listItem",
                content: [firstPara, ...nestedBlocks],
            });
        }
    }

    if (kind === "task") {
        return { node: { type: "checklist", content: items }, nextIndex: i };
    }
    if (kind === "ordered") {
        return {
            node: { type: "orderedList", attrs: { start: first.start ?? 1, type: null }, content: items },
            nextIndex: i,
        };
    }
    return { node: { type: "bulletList", content: items }, nextIndex: i };
}

function parseBlockSlice(lines) {
    const blocks = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];
        if (!line.trim()) {
            i += 1;
            continue;
        }

        const fenceMatch = line.match(FENCE_RE);
        if (fenceMatch) {
            const fenceChar = fenceMatch[1][0];
            const fenceLen = fenceMatch[1].length;
            const rawLang = fenceMatch[2].trim();
            const codeLines = [];
            i += 1;
            const closeRe = new RegExp(`^\\s{0,3}${fenceChar}{${fenceLen},}\\s*$`);
            while (i < lines.length && !closeRe.test(lines[i])) {
                codeLines.push(lines[i]);
                i += 1;
            }
            if (i < lines.length) i += 1;
            const codeText = codeLines.join("\n").replace(/\0/g, "");
            blocks.push({
                type: "codeBlock",
                attrs: { language: rawLang ? rawLang.slice(0, 80) : null },
                content: codeText ? [{ type: "text", text: codeText }] : [],
            });
            continue;
        }

        if (DETAILS_OPEN_RE.test(line)) {
            const innerLines = [];
            i += 1;
            while (i < lines.length && !/^\s*<\/details>\s*$/i.test(lines[i])) {
                innerLines.push(lines[i]);
                i += 1;
            }
            if (i < lines.length) i += 1;
            let titleText = "Details";
            const summaryIdx = innerLines.findIndex((entry) => /<summary\b[^>]*>.*?<\/summary>/i.test(entry));
            if (summaryIdx !== -1) {
                const match = innerLines[summaryIdx].match(/<summary\b[^>]*>(.*?)<\/summary>/i);
                if (match && match[1].trim()) titleText = match[1].trim();
                innerLines.splice(summaryIdx, 1);
            }
            const bodyBlocks = parseBlockSlice(innerLines);
            blocks.push({
                type: "disclosure",
                content: [
                    { type: "disclosureTitle", content: parseInlineMarkdown(titleText) },
                    ...(bodyBlocks.length > 0 ? bodyBlocks : [{ type: "paragraph" }]),
                ],
            });
            continue;
        }

        if (HR_RE.test(line)) {
            blocks.push({ type: "horizontalRule" });
            i += 1;
            continue;
        }

        const headingMatch = line.match(HEADING_RE);
        if (headingMatch) {
            const level = Math.min(3, headingMatch[1].length);
            const content = parseInlineMarkdown(headingMatch[2]);
            blocks.push(content.length > 0 ? { type: "heading", attrs: { level }, content } : { type: "heading", attrs: { level } });
            i += 1;
            continue;
        }

        if (QUOTE_RE.test(line)) {
            const quoteLines = [];
            while (i < lines.length) {
                const q = lines[i].match(QUOTE_RE);
                if (!q) break;
                quoteLines.push(q[1]);
                i += 1;
            }
            const firstQuoteLine = quoteLines[0]?.trim() ?? "";
            const alertMatch = firstQuoteLine.match(ALERT_RE);
            if (alertMatch) {
                const restFirst = alertMatch[2]?.trim();
                const bodyLines = restFirst ? [restFirst, ...quoteLines.slice(1)] : quoteLines.slice(1);
                const inner = parseBlockSlice(bodyLines);
                blocks.push({
                    type: "callout",
                    content: inner.length > 0 ? inner : [{ type: "paragraph" }],
                });
            } else {
                const inner = parseBlockSlice(quoteLines);
                blocks.push({
                    type: "blockquote",
                    content: inner.length > 0 ? inner : [{ type: "paragraph" }],
                });
            }
            continue;
        }

        if (isTableStart(lines, i)) {
            const headerCells = splitTableRow(lines[i]);
            i += 2;
            const bodyRows = [];
            while (i < lines.length && lines[i].trim() && lines[i].includes("|") && !isBlockStarter([lines[i]], 0)) {
                bodyRows.push(splitTableRow(lines[i]));
                i += 1;
            }
            const colCount = Math.max(1, headerCells.length, ...bodyRows.map((row) => row.length));
            const makeCell = (cellType, text) => {
                const inlines = text ? parseInlineMarkdown(text) : [];
                return {
                    type: cellType,
                    attrs: { colspan: 1, rowspan: 1, colwidth: null },
                    content: [inlines.length > 0 ? { type: "paragraph", content: inlines } : { type: "paragraph" }],
                };
            };
            const headerRow = {
                type: "tableRow",
                content: Array.from({ length: colCount }, (_, c) => makeCell("tableHeader", headerCells[c] ?? "")),
            };
            const rows = [headerRow];
            for (const row of bodyRows) {
                rows.push({
                    type: "tableRow",
                    content: Array.from({ length: colCount }, (_, c) => makeCell("tableCell", row[c] ?? "")),
                });
            }
            blocks.push({ type: "table", content: rows });
            continue;
        }

        if (listMarkerKind(line)) {
            const parsedList = parseList(lines, i);
            blocks.push(parsedList.node);
            i = parsedList.nextIndex;
            continue;
        }

        const paraLines = [];
        while (i < lines.length && lines[i].trim() && !isBlockStarter(lines, i)) {
            paraLines.push(lines[i]);
            i += 1;
        }
        if (paraLines.length > 0) {
            blocks.push(paragraphFromLines(paraLines));
        } else {
            i += 1;
        }
    }

    return blocks;
}

/**
 * Converts Markdown or legacy plain-text strings into a valid TipTap/WritingBench JSON document.
 */
export function markdownToWritingDocument(raw) {
    const clean = String(raw || "").replace(/\r\n?/g, "\n").replace(/\0/g, "");
    if (!clean.trim()) {
        return { type: "doc", content: [{ type: "paragraph" }] };
    }
    const blocks = parseBlockSlice(clean.split("\n"));
    return {
        type: "doc",
        content: blocks.length > 0 ? blocks : [{ type: "paragraph" }],
    };
}

/**
 * Resolves the effective WritingBench JSON content for a field.
 */
export function resolveWritingContent(value, content, fallbackMode = "markdown") {
    if (content?.type === "doc" && Array.isArray(content.content)) {
        return content;
    }
    if (fallbackMode === "markdown" && String(value ?? "").trim()) {
        return markdownToWritingDocument(value);
    }
    return undefined;
}

export function hasEffectiveWritingValue(value, content) {
    return Boolean(String(value ?? "").trim()) || hasWritingContentNode(content);
}
