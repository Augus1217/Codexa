import { splitBlockAs } from "@tiptap/pm/commands";
import { TextSelection } from "@tiptap/pm/state";

const FORMATTED_BLOCKS = new Set([
    "blockquote",
    "callout",
    "disclosure",
    "codeBlock",
]);

export function continueWritingList(editor) {
    const { $from, empty } = editor.state.selection;
    if ($from.depth < 2) return false;
    const item = $from.node(-1);
    const name = item.type.name;
    if (name !== "listItem" && name !== "checkItem") return false;
    if (empty && item.childCount === 1 && $from.parent.content.size === 0) {
        return editor.commands.liftListItem(name);
    }
    return editor.commands.splitListItem(name, name === "checkItem" ? { checked: false } : undefined);
}

export const insertDefaultParagraph = (state, dispatch) => {
    const paragraph = state.schema.nodes.paragraph;
    const { $from } = state.selection;
    if (!(state.selection instanceof TextSelection) || $from.parent.type.name === "disclosureTitle") {
        return false;
    }

    const transaction = state.tr.deleteSelection();
    const position = transaction.selection.$from;
    let formattedDepth = 0;
    for (let depth = position.depth; depth > 0; depth--) {
        const name = position.node(depth).type.name;
        if (name === "tableCell" || name === "tableHeader") break;
        if (FORMATTED_BLOCKS.has(name)) formattedDepth = depth;
    }

    if (!formattedDepth) {
        return splitBlockAs(() => ({ type: paragraph }))(
            state,
            dispatch && ((next) => dispatch(next.setStoredMarks([]))),
        );
    }

    const block = position.node(formattedDepth);
    const hasContent = block.textBetween(0, block.content.size, "", "\uFFFC").length > 0;
    const start = hasContent ? position.after(formattedDepth) : position.before(formattedDepth);
    transaction.replaceWith(start, position.after(formattedDepth), paragraph.create());
    transaction.setSelection(TextSelection.create(transaction.doc, start + 1)).setStoredMarks([]);
    dispatch?.(transaction.scrollIntoView());
    return true;
};
