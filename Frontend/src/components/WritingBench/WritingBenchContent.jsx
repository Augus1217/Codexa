import { Fragment, useId, useMemo, useState } from "react";
import "./writingBench.css";
import { ChevronRight } from "lucide-react";
import { CodeBlockPreview } from "./CodeBlockPreview";
import { resolveWritingContent } from "./markdownToWriting";
import { TABLE_CELL_WIDTH } from "./tableConstants";

function WritingDisclosure({ title, children }) {
    const [open, setOpen] = useState(false);
    const panelId = useId();

    return (
        <div data-disclosure="" data-open={open}>
            <button
                type="button"
                className="writing-disclosure-trigger"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen((previous) => !previous)}
            >
                <ChevronRight size={15} aria-hidden="true" />
                <span>{title}</span>
            </button>
            <div className="writing-disclosure-panel" id={panelId} inert={!open ? "" : undefined}>
                <div className="writing-disclosure-clip">
                    <div className="writing-disclosure-body">{children}</div>
                </div>
            </div>
        </div>
    );
}

function renderNode(node, key) {
    if (!node) return null;

    if (node.type === "disclosure") {
        const [first, ...body] = node.content ?? [];
        const hasTitle = first?.type === "disclosureTitle";
        return (
            <WritingDisclosure
                key={key}
                title={hasTitle && first.content?.length ? first.content.map(renderNode) : "Details"}
            >
                {(hasTitle ? body : node.content)?.map(renderNode)}
            </WritingDisclosure>
        );
    }

    if (node.type === "codeBlock") {
        const code =
            node.content
                ?.map((child) => (child.type === "hardBreak" ? "\n" : child.text ?? ""))
                .join("") ?? "";
        return <CodeBlockPreview key={key} code={code} language={node.attrs?.language} />;
    }

    const children = node.content?.map(renderNode);
    switch (node.type) {
        case "text":
            return (
                <Fragment key={key}>
                    {(node.marks ?? []).reduce((text, mark) => {
                        switch (mark.type) {
                            case "bold":
                                return <strong>{text}</strong>;
                            case "italic":
                                return <em>{text}</em>;
                            case "strike":
                                return <s>{text}</s>;
                            case "underline":
                                return <u>{text}</u>;
                            case "code":
                                return <code>{text}</code>;
                            default:
                                return text;
                        }
                    }, node.text)}
                </Fragment>
            );
        case "paragraph":
            return <p key={key}>{children?.length ? children : <br />}</p>;
        case "heading": {
            const Heading = node.attrs?.level === 3 ? "h3" : node.attrs?.level === 2 ? "h2" : "h1";
            return <Heading key={key}>{children}</Heading>;
        }
        case "bulletList":
            return <ul key={key}>{children}</ul>;
        case "orderedList":
            return (
                <ol key={key} start={Number(node.attrs?.start) || 1}>
                    {children}
                </ol>
            );
        case "listItem":
            return <li key={key}>{children}</li>;
        case "checklist":
            return (
                <ul key={key} data-checklist="">
                    {children}
                </ul>
            );
        case "checkItem":
            return (
                <li key={key} data-check-item="" data-checked={String(node.attrs?.checked === true)}>
                    <input
                        type="checkbox"
                        checked={node.attrs?.checked === true}
                        readOnly
                        disabled
                        aria-label="Checklist item"
                    />
                    <div>{children}</div>
                </li>
            );
        case "callout":
            return (
                <aside key={key} data-callout="">
                    {children}
                </aside>
            );
        case "blockquote":
            return <blockquote key={key}>{children}</blockquote>;
        case "disclosureTitle":
            return <summary key={key}>{children}</summary>;
        case "horizontalRule":
            return <hr key={key} />;
        case "hardBreak":
            return <br key={key} />;
        case "dateStamp":
            return (
                <time key={key} data-date-stamp="" dateTime={String(node.attrs?.date ?? "")}>
                    {String(node.attrs?.label ?? "")}
                </time>
            );
        case "table": {
            const columns =
                node.content?.[0]?.content?.reduce(
                    (total, cell) => total + (Number(cell.attrs?.colspan) || 1),
                    0,
                ) ?? 0;
            return (
                <div className="writing-table-preview" key={key}>
                    <table style={{ minWidth: columns * TABLE_CELL_WIDTH }}>
                        <tbody>{children}</tbody>
                    </table>
                </div>
            );
        }
        case "tableRow":
            return <tr key={key}>{children}</tr>;
        case "tableCell":
        case "tableHeader": {
            const Cell = node.type === "tableCell" ? "td" : "th";
            return (
                <Cell
                    key={key}
                    colSpan={Number(node.attrs?.colspan) || 1}
                    rowSpan={Number(node.attrs?.rowspan) || 1}
                >
                    {children}
                </Cell>
            );
        }
        default:
            return <Fragment key={key}>{children}</Fragment>;
    }
}

export function WritingBenchContent({
    value = "",
    content = null,
    className = "",
    fallbackMode = "markdown",
    emptyText = null,
}) {
    const safeValue = String(value ?? "");
    const resolved = useMemo(
        () => resolveWritingContent(safeValue, content, fallbackMode),
        [content, fallbackMode, safeValue],
    );

    if (!safeValue.trim() && !content) {
        return emptyText ? (
            <p className={`text-sm italic text-zinc-500 ${className}`}>{emptyText}</p>
        ) : null;
    }

    return resolved?.type === "doc" && Array.isArray(resolved.content) ? (
        <div className={`writing-bench-copy ${className}`}>{resolved.content.map(renderNode)}</div>
    ) : (
        <p className={`whitespace-pre-wrap break-words ${className}`}>{safeValue}</p>
    );
}

export default WritingBenchContent;
