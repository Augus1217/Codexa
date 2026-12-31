import { Extension, getTextBetween, getTextSerializersFromSchema, Node } from "@tiptap/react";
import { Plugin } from "@tiptap/pm/state";
import { columnResizing, goToNextCell, tableEditing } from "@tiptap/pm/tables";
import StarterKit from "@tiptap/starter-kit";
import { WritingCodeEditor } from "./codeBlockEditor";
import { moveWritingRow, TABLE_CELL_WIDTH, writingTableView } from "./tableEditor";
import { writingDocumentToMarkdown } from "./writingToMarkdown";

import { continueWritingList, insertDefaultParagraph } from "./paragraphBreak";

export function writingDocument(text) {
    return {
        type: "doc",
        content: String(text ?? "").split("\n").map((line) => ({
            type: "paragraph",
            ...(line ? { content: [{ type: "text", text: line }] } : {}),
        })),
    };
}

export function hasWritingContent(content) {
    if (!content) return false;
    return (
        Boolean(content.text?.trim()) ||
        content.type === "horizontalRule" ||
        content.type === "dateStamp" ||
        content.type === "table" ||
        (content.content?.some(hasWritingContent) ?? false)
    );
}

function writingLength(doc, fallbackMode = "markdown") {
    if (fallbackMode === "markdown") {
        return writingDocumentToMarkdown(doc.toJSON()).length;
    }
    const text = getTextBetween(doc, { from: 0, to: doc.content.size }, {
        blockSeparator: "\n",
        textSerializers: getTextSerializersFromSchema(doc.type.schema),
    });
    return Math.max(doc.textContent.length, text.trim().length);
}

const Checklist = Node.create({
    name: "checklist",
    group: "block",
    content: "checkItem+",
    parseHTML: () => [{ tag: "ul[data-checklist]" }],
    renderHTML: () => ["ul", { "data-checklist": "" }, 0],
});

const CheckItem = Node.create({
    name: "checkItem",
    content: "paragraph block*",
    defining: true,
    addAttributes: () => ({
        checked: { default: false, parseHTML: (el) => el.getAttribute("data-checked") === "true" },
    }),
    parseHTML: () => [{ tag: "li[data-check-item]" }],
    renderHTML: ({ node }) => ["li", { "data-check-item": "", "data-checked": String(node.attrs.checked) }, 0],
    addNodeView() {
        return ({ node, editor, getPos }) => {
            const dom = document.createElement("li");
            dom.dataset.checkItem = "";
            dom.dataset.checked = String(node.attrs.checked);
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = node.attrs.checked;
            checkbox.setAttribute("aria-label", "Complete checklist item");
            checkbox.contentEditable = "false";
            const contentDOM = document.createElement("div");
            checkbox.onchange = () => {
                const pos = getPos();
                if (pos === undefined) return;
                editor.view.dispatch(
                    editor.state.tr.setNodeMarkup(pos, undefined, { checked: checkbox.checked }),
                );
            };
            dom.append(checkbox, contentDOM);
            return {
                dom,
                contentDOM,
                stopEvent: (event) => event.target === checkbox,
                update(next) {
                    if (next.type !== node.type) return false;
                    checkbox.checked = next.attrs.checked;
                    dom.dataset.checked = String(next.attrs.checked);
                    return true;
                },
            };
        };
    },
});

const Callout = Node.create({
    name: "callout",
    group: "block",
    content: "block+",
    defining: true,
    parseHTML: () => [{ tag: "aside[data-callout]" }],
    renderHTML: () => ["aside", { "data-callout": "" }, 0],
});

const Disclosure = Node.create({
    name: "disclosure",
    group: "block",
    content: "disclosureTitle block+",
    defining: true,
    parseHTML: () => [{ tag: "details[data-disclosure]" }],
    renderHTML: () => ["details", { "data-disclosure": "", open: "" }, 0],
});

const DisclosureTitle = Node.create({
    name: "disclosureTitle",
    content: "inline*",
    defining: true,
    parseHTML: () => [{ tag: "summary" }],
    renderHTML: () => ["summary", 0],
    addKeyboardShortcuts() {
        return {
            Enter: () => {
                const { state } = this.editor;
                const { $from } = state.selection;
                if ($from.parent.type.name !== this.name) return false;
                return this.editor.commands.setTextSelection($from.after() + 1);
            },
        };
    },
});

const DateStamp = Node.create({
    name: "dateStamp",
    group: "inline",
    inline: true,
    atom: true,
    addAttributes: () => ({
        date: { default: "", parseHTML: (el) => el.getAttribute("datetime") || "" },
        label: { default: "", parseHTML: (el) => el.textContent || "" },
    }),
    parseHTML: () => [{ tag: "time[data-date-stamp]" }],
    renderHTML: ({ node }) => ["time", { "data-date-stamp": "", datetime: node.attrs.date }, node.attrs.label],
    renderText: ({ node }) => node.attrs.label,
});

const Table = Node.create({
    name: "table",
    group: "block",
    content: "tableRow+",
    isolating: true,
    parseHTML: () => [{ tag: "table" }],
    renderHTML: () => ["table", ["tbody", 0]],
    addNodeView: () => writingTableView,
    addProseMirrorPlugins: () => [columnResizing({ View: null, defaultCellMinWidth: TABLE_CELL_WIDTH }), tableEditing()],
    addKeyboardShortcuts() {
        return {
            Tab: () => goToNextCell(1)(this.editor.state, this.editor.view.dispatch),
            "Shift-Tab": () => goToNextCell(-1)(this.editor.state, this.editor.view.dispatch),
            "Mod-Alt-Shift-ArrowUp": () => moveWritingRow(-1)(this.editor.state, this.editor.view.dispatch),
            "Mod-Alt-Shift-ArrowDown": () => moveWritingRow(1)(this.editor.state, this.editor.view.dispatch),
        };
    },
});

const TableRow = Node.create({
    name: "tableRow",
    content: "(tableCell | tableHeader)+",
    parseHTML: () => [{ tag: "tr" }],
    renderHTML: () => ["tr", 0],
});

const TableCell = Node.create({
    name: "tableCell",
    addOptions: () => ({ header: false }),
    content: "block+",
    isolating: true,
    addAttributes() {
        return {
            colspan: { default: 1, parseHTML: (el) => Number(el.getAttribute("colspan")) || 1 },
            rowspan: { default: 1, parseHTML: (el) => Number(el.getAttribute("rowspan")) || 1 },
            colwidth: {
                default: null,
                parseHTML: (el) => el.getAttribute("data-colwidth")?.split(",").map(Number) ?? null,
                renderHTML: ({ colwidth }) => (colwidth ? { "data-colwidth": colwidth.join(",") } : {}),
            },
        };
    },
    parseHTML() {
        return [{ tag: this.options.header ? "th" : "td" }];
    },
    renderHTML({ HTMLAttributes }) {
        return [this.options.header ? "th" : "td", HTMLAttributes, 0];
    },
});

const TABLE_ROLES = { table: "table", tableRow: "row", tableCell: "cell", tableHeader: "header_cell" };

const TableSchema = Extension.create({
    name: "writingTableSchema",
    extendNodeSchema: (extension) => (TABLE_ROLES[extension.name] ? { tableRole: TABLE_ROLES[extension.name] } : {}),
});

const ParagraphBreak = Extension.create({
    name: "writingParagraphBreak",
    priority: 1_000,
    addKeyboardShortcuts() {
        return {
            Enter: () => continueWritingList(this.editor) || insertDefaultParagraph(this.editor.state, this.editor.view.dispatch),
            "Shift-Enter": () => {
                if (continueWritingList(this.editor)) return true;
                const { state, view } = this.editor;
                if (!state.selection.$from.parent.type.spec.code) return false;
                view.dispatch(state.tr.insertText("\n").scrollIntoView());
                return true;
            },
        };
    },
});

export function writingBenchExtensions(maxLength, fallbackMode = "markdown") {
    return [
        StarterKit.configure({ link: false, heading: { levels: [1, 2, 3] } }),
        ParagraphBreak,
        WritingCodeEditor,
        Checklist,
        CheckItem,
        Callout,
        Disclosure,
        DisclosureTitle,
        DateStamp,
        TableSchema,
        Table,
        TableRow,
        TableCell,
        TableCell.extend({ name: "tableHeader" }).configure({ header: true }),
        Extension.create({
            name: "writingLengthLimit",
            addProseMirrorPlugins: () => [
                new Plugin({
                    filterTransaction: (transaction, state) => {
                        if (!transaction.docChanged) return true;
                        const length = writingLength(transaction.doc, fallbackMode);
                        return length <= maxLength || length <= writingLength(state.doc, fallbackMode);
                    },
                }),
            ],
        }),
    ];
}
