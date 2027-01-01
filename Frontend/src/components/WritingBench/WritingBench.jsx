import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import "./writingBench.css";
import { EditorContent, useEditor } from "@tiptap/react";
import { motion, useReducedMotion } from "framer-motion";
import { AnchoredPopover } from "./AnchoredPopover";
import {
    WRITING_BENCH_SLASH_HINT,
    WRITING_COMMAND_GROUPS,
    findWritingCommandAtSelection,
    formatWritingBenchPlaceholder,
    writingCommandsFor,
} from "./commands";
import { activeLineHintPluginKey, writingBenchExtensions, writingDocument } from "./extensions";
import { markdownToWritingDocument } from "./markdownToWriting";
import { writingDocumentToMarkdown } from "./writingToMarkdown";

const paragraph = { type: "paragraph" };
const newRow = (type) => ({
    type: "tableRow",
    content: Array.from({ length: 3 }, () => ({ type, content: [paragraph] })),
});

function menuAtSelection(editor, container) {
    const match = findWritingCommandAtSelection(editor.state.selection);
    if (!match) return null;
    const caret = editor.view.coordsAtPos(match.from);
    const bounds = container.getBoundingClientRect();
    return { ...match, left: caret.left - bounds.left, top: caret.bottom - bounds.top };
}

export function WritingBench({
    value = "",
    content = null,
    onChange,
    label = "Description",
    placeholder = "Write something...",
    onInsertMedia,
    onAttachFile,
    onPasteFiles,
    onSubmit,
    onCancel,
    onBlur,
    autoFocus = false,
    maxLength = 10000,
    fallbackMode = "markdown",
    className = "",
}) {
    const wrapper = useRef(null);
    const anchor = useRef(null);
    const optionsList = useRef(null);
    const dateInput = useRef(null);
    const previousMenu = useRef(null);
    const dismissed = useRef(null);
    const loadingValue = useRef(false);
    const lastEmittedRef = useRef(null);
    const [menu, setMenu] = useState(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const [dateMode, setDateMode] = useState(false);
    const listId = useId();
    const reduceMotion = useReducedMotion();

    const effectivePlaceholder = useMemo(
        () => formatWritingBenchPlaceholder(placeholder),
        [placeholder],
    );
    const hintsRef = useRef({
        emptyPlaceholder: effectivePlaceholder,
        lineHint: WRITING_BENCH_SLASH_HINT,
    });
    hintsRef.current = {
        emptyPlaceholder: effectivePlaceholder,
        lineHint: WRITING_BENCH_SLASH_HINT,
    };
    const extensions = useMemo(
        () => writingBenchExtensions(maxLength, fallbackMode, () => hintsRef.current),
        [maxLength, fallbackMode],
    );

    const syncMenu = useCallback((editor) => {
        if (!wrapper.current) return;
        const candidate = menuAtSelection(editor, wrapper.current);
        if (!candidate) dismissed.current = null;
        const next =
            candidate && dismissed.current !== `${candidate.from}:${candidate.query}`
                ? candidate
                : null;
        const previous = previousMenu.current;
        previousMenu.current = next;
        if (previous?.from !== next?.from || previous?.query !== next?.query) setActiveIndex(0);
        setMenu(next);
        if (!next) setDateMode(false);
    }, []);

    const closeMenu = useCallback(() => {
        const current = previousMenu.current;
        if (current) dismissed.current = `${current.from}:${current.query}`;
        previousMenu.current = null;
        setMenu(null);
        setDateMode(false);
    }, []);

    const resolveDoc = useCallback(
        (val, docContent) =>
            docContent ??
            (fallbackMode === "markdown" && String(val ?? "").trim()
                ? markdownToWritingDocument(val)
                : writingDocument(val)),
        [fallbackMode],
    );

    const initialContent = useMemo(
        () => resolveDoc(value, content),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [],
    );

    const editor = useEditor({
        immediatelyRender: false,
        extensions,
        content: initialContent,
        autofocus: autoFocus,
        editorProps: {
            attributes: {
                role: "textbox",
                "aria-multiline": "true",
                "aria-label": label,
            },
            handlePaste: (_view, event) => {
                const files = Array.from(event.clipboardData?.files ?? []);
                if (files.length > 0 && onPasteFiles) onPasteFiles(files);
                return (
                    files.length > 0 &&
                    Boolean(onPasteFiles) &&
                    !event.clipboardData?.getData("text/plain")
                );
            },
        },
        onTransaction: ({ editor: activeEditor }) => {
            if (!loadingValue.current) syncMenu(activeEditor);
        },
        onUpdate: ({ editor: activeEditor }) => {
            const json = activeEditor.getJSON();
            const serialized =
                fallbackMode === "markdown"
                    ? writingDocumentToMarkdown(json)
                    : activeEditor.getText({ blockSeparator: "\n" });
            lastEmittedRef.current = serialized;
            onChange?.(serialized, json);
        },
    });

    // Refresh active-line placeholder decorations whenever placeholder prop changes
    useEffect(() => {
        if (!editor || editor.isDestroyed) return;
        editor.view.dispatch(
            editor.state.tr.setMeta(activeLineHintPluginKey, { refresh: true }),
        );
    }, [editor, effectivePlaceholder]);

    // Keep TipTap synced only when external value changes (AI generator, modal reset, record switch)
    useEffect(() => {
        if (!editor) return;
        const incoming = String(value ?? "");
        if (!content && incoming === lastEmittedRef.current) return;
        const nextDoc = resolveDoc(incoming, content);
        if (JSON.stringify(nextDoc) === JSON.stringify(editor.getJSON())) return;
        lastEmittedRef.current = incoming;
        loadingValue.current = true;
        editor.commands.setContent(nextDoc, { emitUpdate: false });
        loadingValue.current = false;
    }, [editor, value, content, resolveDoc]);

    const options = menu
        ? writingCommandsFor(menu.query).filter(
              ({ id }) =>
                  (id !== "media" || Boolean(onInsertMedia)) &&
                  (id !== "attachment" || Boolean(onAttachFile)),
          )
        : [];
    const activeCommand = options[activeIndex];

    useEffect(() => {
        if (dateMode) dateInput.current?.focus();
    }, [dateMode]);

    useEffect(() => {
        optionsList.current
            ?.querySelector('[aria-selected="true"]')
            ?.scrollIntoView({ block: "nearest" });
    }, [activeIndex, menu?.query]);

    function runCommand(command) {
        if (!editor || !menu) return;
        if (command.id === "date") {
            setDateMode(true);
            return;
        }
        const chain = editor.chain().focus().deleteRange({ from: menu.from, to: menu.to });
        closeMenu();
        switch (command.id) {
            case "heading1":
                chain.setHeading({ level: 1 }).run();
                break;
            case "heading2":
                chain.setHeading({ level: 2 }).run();
                break;
            case "heading3":
                chain.setHeading({ level: 3 }).run();
                break;
            case "bullets":
                chain.toggleBulletList().run();
                break;
            case "numbered":
                chain.toggleOrderedList().run();
                break;
            case "quote":
                chain.toggleBlockquote().run();
                break;
            case "code":
                chain.setCodeBlock().run();
                break;
            case "divider":
                chain.setHorizontalRule().run();
                break;
            case "checklist":
                chain
                    .insertContent({
                        type: "checklist",
                        content: [{ type: "checkItem", content: [paragraph] }],
                    })
                    .run();
                break;
            case "callout":
                chain.insertContent({ type: "callout", content: [paragraph] }).run();
                break;
            case "disclosure":
                chain
                    .insertContent({
                        type: "disclosure",
                        content: [
                            { type: "disclosureTitle", content: [{ type: "text", text: "Details" }] },
                            paragraph,
                        ],
                    })
                    .run();
                break;
            case "table":
                chain
                    .insertContent({
                        type: "table",
                        content: [newRow("tableHeader"), newRow("tableCell"), newRow("tableCell")],
                    })
                    .run();
                break;
            case "media":
                chain.run();
                onInsertMedia?.();
                break;
            case "attachment":
                chain.run();
                onAttachFile?.();
                break;
            default:
                break;
        }
    }

    function insertDate() {
        const date = dateInput.current?.value;
        if (!editor || !menu || !date) return;
        const formatted = new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
            dateStyle: "medium",
        });
        editor
            .chain()
            .focus()
            .deleteRange({ from: menu.from, to: menu.to })
            .insertContent([
                { type: "dateStamp", attrs: { date, label: formatted } },
                { type: "text", text: " " },
            ])
            .run();
        closeMenu();
    }

    function handleKey(event) {
        if (event.nativeEvent?.isComposing) return;
        if (menu && !dateMode && !event.metaKey && !event.ctrlKey && !event.altKey) {
            if ((event.key === "ArrowDown" || event.key === "ArrowUp") && options.length) {
                event.preventDefault();
                event.stopPropagation();
                setActiveIndex(
                    (index) => (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length,
                );
                return;
            }
            if (event.key === "Enter" && !event.shiftKey && activeCommand) {
                event.preventDefault();
                event.stopPropagation();
                runCommand(activeCommand);
                return;
            }
            if (event.key === "Tab") closeMenu();
        }
        if (event.key === "Enter" && !dateMode && (event.metaKey || event.ctrlKey) && onSubmit) {
            event.preventDefault();
            event.stopPropagation();
            onSubmit();
        } else if (event.key === "Escape" && !menu && onCancel) {
            event.preventDefault();
            onCancel();
        }
    }

    return (
        <div
            ref={wrapper}
            className={`writing-bench relative ${className}`}
            onKeyDownCapture={handleKey}
            onBlur={
                onBlur &&
                ((event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) onBlur();
                })
            }
        >
            {editor ? (
                <EditorContent editor={editor} className="writing-bench-copy" />
            ) : (
                <div role="textbox" aria-label={label} className="min-h-20 text-sm text-zinc-500">
                    {value || effectivePlaceholder}
                </div>
            )}

            {menu && (
                <>
                    <span
                        ref={anchor}
                        tabIndex={-1}
                        onFocus={() => editor?.commands.focus()}
                        aria-hidden="true"
                        className="pointer-events-none absolute"
                        style={{ left: menu.left, top: menu.top }}
                    />
                    <AnchoredPopover
                        triggerRef={anchor}
                        onClose={closeMenu}
                        width={284}
                        maxHeight={460}
                        ariaLabel="Writing commands"
                    >
                        <motion.div
                            initial={reduceMotion ? false : { opacity: 0, y: -5, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            className="flex min-h-0 flex-col"
                        >
                            {dateMode ? (
                                <div className="flex flex-wrap items-end gap-2.5 p-3.5">
                                    <label className="grid min-w-0 flex-1 gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                                        Insert Date
                                        <input
                                            ref={dateInput}
                                            type="date"
                                            className="min-w-0 rounded-xl bg-white/[0.06] px-3 py-2 text-xs font-semibold text-zinc-100 focus:outline-none focus:ring-1 focus:ring-white/30"
                                            onKeyDown={(event) => {
                                                if (event.key === "Enter") {
                                                    event.preventDefault();
                                                    insertDate();
                                                }
                                            }}
                                        />
                                    </label>
                                    <button
                                        type="button"
                                        onClick={insertDate}
                                        className="rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-black hover:bg-zinc-200 transition-colors cursor-pointer"
                                    >
                                        Insert
                                    </button>
                                </div>
                            ) : (
                                <div
                                    id={listId}
                                    ref={optionsList}
                                    role="listbox"
                                    aria-label="Insert a block"
                                    className="overflow-y-auto overscroll-contain p-2 space-y-0.5 custom-scrollbar"
                                >
                                    {options.map(({ id, label: itemLabel, icon: Icon, group, hint }, index) => {
                                        const showGroup = index === 0 || group !== options[index - 1].group;
                                        return (
                                            <div key={id}>
                                                {showGroup && (
                                                    <div
                                                        className={`px-2.5 pb-1 text-[10px] font-bold uppercase tracking-widest text-zinc-500 ${
                                                            index > 0 ? "mt-2 pt-1.5" : "pt-0.5"
                                                        }`}
                                                    >
                                                        {WRITING_COMMAND_GROUPS[group] || "Blocks"}
                                                    </div>
                                                )}
                                                <button
                                                    type="button"
                                                    role="option"
                                                    aria-selected={activeIndex === index}
                                                    tabIndex={-1}
                                                    onMouseDown={(event) => event.preventDefault()}
                                                    onPointerMove={(event) => {
                                                        if (event.pointerType === "mouse") setActiveIndex(index);
                                                    }}
                                                    onClick={() => runCommand(options[index])}
                                                    className="wb-cmd-item"
                                                >
                                                    <span className="wb-cmd-icon" aria-hidden="true">
                                                        <Icon size={14} />
                                                    </span>
                                                    <span className="flex-1 truncate">{itemLabel}</span>
                                                    {hint && <kbd className="wb-cmd-kbd">{hint}</kbd>}
                                                </button>
                                            </div>
                                        );
                                    })}
                                    {!options.length && (
                                        <p className="px-3 py-3 text-xs text-zinc-500">
                                            No matching blocks
                                        </p>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    </AnchoredPopover>
                </>
            )}
        </div>
    );
}

export default WritingBench;
