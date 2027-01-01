import {
    CalendarDays,
    ChevronsUpDown,
    CodeXml,
    Heading1,
    Heading2,
    Heading3,
    Image,
    Lightbulb,
    List,
    ListChecks,
    ListOrdered,
    Minus,
    Paperclip,
    Quote,
    Table2,
} from "lucide-react";

export const WRITING_COMMAND_GROUPS = [
    "Typography",
    "Lists",
    "Media",
    "Blocks",
    "Structure",
];

export const writingCommands = [
    { id: "heading1", label: "Heading 1", hint: "#", icon: Heading1, group: 0 },
    { id: "heading2", label: "Heading 2", hint: "##", icon: Heading2, group: 0 },
    { id: "heading3", label: "Heading 3", hint: "###", icon: Heading3, group: 0 },
    { id: "bullets", label: "Bulleted list", hint: "-", icon: List, group: 1 },
    { id: "numbered", label: "Numbered list", hint: "1.", icon: ListOrdered, group: 1 },
    { id: "checklist", label: "Checklist", hint: "[ ]", icon: ListChecks, group: 1 },
    { id: "media", label: "Insert media", icon: Image, group: 2 },
    { id: "attachment", label: "Attach file", icon: Paperclip, group: 2 },
    { id: "quote", label: "Blockquote", hint: ">", icon: Quote, group: 3 },
    { id: "callout", label: "Callout", icon: Lightbulb, group: 3 },
    { id: "disclosure", label: "Collapsible section", icon: ChevronsUpDown, group: 3 },
    { id: "code", label: "Code block", hint: "```", icon: CodeXml, group: 3 },
    { id: "table", label: "Table", icon: Table2, group: 4 },
    { id: "divider", label: "Divider", hint: "---", icon: Minus, group: 4 },
    { id: "date", label: "Date", icon: CalendarDays, group: 4 },
];

export function findWritingCommand(text) {
    const match = /(?:^|\s)([/\\])([\w-]*)$/.exec(text);
    return match ? { query: match[2].toLowerCase(), length: match[1].length + match[2].length } : null;
}

export function findWritingCommandAtSelection(selection) {
    const { $from, empty, from: to } = selection;
    if (!empty || !$from.parent.isTextblock || $from.parent.type.spec.code) return null;
    const text = $from.parent.textBetween(0, $from.parentOffset, "\n", (node) =>
        node.type.name === "hardBreak" ? "\n" : "\uFFFC",
    );
    const match = findWritingCommand(text);
    return match ? { from: to - match.length, to, query: match.query } : null;
}

export const WRITING_BENCH_SLASH_HINT = "Type '/' for headings, lists, tables & code";

export function formatWritingBenchPlaceholder(placeholder) {
    const trimmed = String(placeholder ?? "").trim();
    if (!trimmed) return WRITING_BENCH_SLASH_HINT;
    if (/(?:^|\s)\/(?:\s|$)|'\/'/.test(trimmed)) return trimmed;
    return `${trimmed} · Type '/' for commands`;
}

export function writingCommandsFor(query) {
    const q = String(query ?? "").toLowerCase();
    return writingCommands.filter(
        (command) => command.label.toLowerCase().includes(q) || command.id.startsWith(q),
    );
}
