import { Extension } from "@tiptap/react";
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { Plugin } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { normalizeLanguage } from "./prismHelper";
import { CodeLanguageSelect } from "./CodeLanguageSelect";
import { writingCodeLineNumbers, writingCodeTokens } from "./writingCode";

const codeBlockView = (node, view, getPos) => {
    const dom = document.createElement("div");
    dom.className = "writing-code-block";

    const bar = document.createElement("div");
    bar.className = "writing-code-toolbar";
    bar.contentEditable = "false";

    const dots = document.createElement("div");
    dots.className = "writing-code-dots";
    dots.setAttribute("aria-hidden", "true");
    dots.innerHTML = "<span></span><span></span><span></span>";

    const pickerMount = document.createElement("div");
    bar.append(dots, pickerMount);

    const languageRoot = createRoot(pickerMount);
    let previousLanguage;

    function setLanguage(language) {
        const position = getPos();
        if (position === undefined) return;
        const block = view.state.doc.nodeAt(position);
        if (block?.type !== node.type) return;
        view.dispatch(
            view.state.tr.setNodeMarkup(position, undefined, {
                ...block.attrs,
                language: language || null,
            }),
        );
    }

    const grid = document.createElement("div");
    grid.className = "writing-code-grid";
    const gutter = document.createElement("div");
    gutter.className = "writing-code-gutter";
    gutter.contentEditable = "false";
    gutter.setAttribute("aria-hidden", "true");
    const pre = document.createElement("pre");
    pre.className = "writing-code-pre";
    const contentDOM = document.createElement("code");
    pre.append(contentDOM);
    grid.append(gutter, pre);
    dom.append(bar, grid);

    function sync(next) {
        const count = writingCodeLineNumbers(next.textContent);
        if (gutter.textContent !== count) gutter.textContent = count;
        const value = next.attrs.language ? normalizeLanguage(next.attrs.language) : "";
        if (value !== previousLanguage) {
            previousLanguage = value;
            languageRoot.render(createElement(CodeLanguageSelect, { value, onChange: setLanguage }));
        }
    }

    sync(node);
    return {
        dom,
        contentDOM,
        update(next) {
            if (next.type !== node.type) return false;
            sync(next);
            return true;
        },
        stopEvent: (event) => bar.contains(event.target),
        destroy: () => queueMicrotask(() => languageRoot.unmount()),
        ignoreMutation: (record) => record.type !== "selection" && !contentDOM.contains(record.target),
    };
};

function syntaxDecorations({ doc }) {
    const decorations = [];
    doc.descendants((node, pos) => {
        if (node.type.name !== "codeBlock") return;
        let offset = pos + 1;
        for (const { text, kind } of writingCodeTokens(node.textContent, node.attrs.language)) {
            const end = offset + text.length;
            if (kind) decorations.push(Decoration.inline(offset, end, { class: `writing-code-token ${kind}` }));
            offset = end;
        }
        return false;
    });
    return DecorationSet.create(doc, decorations);
}

export const WritingCodeEditor = Extension.create({
    name: "writingCodeEditor",
    addProseMirrorPlugins: () => [
        new Plugin({
            state: {
                init: (_config, state) => syntaxDecorations(state),
                apply: (transaction, previous, _oldState, newState) =>
                    transaction.docChanged ? syntaxDecorations(newState) : previous,
            },
            props: {
                nodeViews: { codeBlock: codeBlockView },
                decorations(state) {
                    return this.getState(state);
                },
            },
        }),
    ],
});
