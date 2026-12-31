import { DOMSerializer } from "@tiptap/pm/model";
import {
    addColumn,
    addRow,
    addRowAfter,
    addRowBefore,
    CellSelection,
    deleteRow,
    isInTable,
    moveTableRow,
    selectedRect,
    TableMap,
    TableView,
    tableNodeTypes,
} from "@tiptap/pm/tables";
import { TABLE_CELL_WIDTH } from "./tableConstants";

export { TABLE_CELL_WIDTH };

function control(label, symbol, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.title = label;
    button.setAttribute("aria-label", label);
    button.textContent = symbol;
    button.contentEditable = "false";
    return button;
}

async function copyRow(row) {
    const text = Array.from({ length: row.childCount }, (_, index) =>
        row.child(index).textBetween(0, row.child(index).content.size, "\n"),
    ).join("\t");
    const table = document.createElement("table");
    const tbody = table.createTBody();
    tbody.append(DOMSerializer.fromSchema(row.type.schema).serializeNode(row));
    if (navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
        try {
            await navigator.clipboard.write([
                new ClipboardItem({
                    "text/plain": new Blob([text], { type: "text/plain" }),
                    "text/html": new Blob([table.outerHTML], { type: "text/html" }),
                }),
            ]);
            return;
        } catch {
            // Fall back to plain text if the browser blocks rich clipboard writes.
        }
    }
    await navigator.clipboard.writeText(text);
}

export const writingTableView = ({ node: initialNode, view, getPos }) => {
    const table = new TableView(initialNode, TABLE_CELL_WIDTH);
    const dom = document.createElement("div");
    dom.className = "writing-table";
    const layout = document.createElement("div");
    layout.className = "writing-table-layout";
    const left = control("Add column", "+", "writing-table-add writing-table-add-column");
    const rail = document.createElement("div");
    rail.className = "writing-table-rail";
    rail.contentEditable = "false";
    const viewport = table.dom;
    viewport.classList.add("writing-table-viewport");
    const bottom = control("Add row", "+", "writing-table-add writing-table-add-row");
    const drag = document.createElement("input");
    drag.type = "range";
    drag.min = "0";
    drag.setAttribute("aria-label", "Scroll table horizontally");
    drag.className = "writing-table-scroll";
    drag.contentEditable = "false";
    layout.append(left, rail, viewport);
    dom.append(layout, bottom, drag);

    let menu = null;
    let activeRow = null;
    let menuTrigger = null;
    let frame = 0;

    function syncScroll() {
        const overflow = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
        drag.hidden = overflow < 2;
        drag.max = String(overflow);
        drag.value = String(viewport.scrollLeft);
    }
    viewport.addEventListener("scroll", syncScroll, { passive: true });
    drag.oninput = () => {
        viewport.scrollLeft = Number(drag.value);
    };

    function stateForRow(row) {
        const start = getPos();
        if (start === undefined) return null;
        const node = view.state.doc.nodeAt(start);
        if (!node || row < 0 || row >= node.childCount) return null;
        const map = TableMap.get(node);
        const resolve = (column) => view.state.doc.resolve(start + 1 + map.positionAt(row, column, node));
        return view.state.apply(
            view.state.tr.setSelection(CellSelection.rowSelection(resolve(0), resolve(map.width - 1))),
        );
    }

    function applyToRow(row, command) {
        const state = stateForRow(row);
        if (state && command(state, view.dispatch)) view.focus();
    }

    function extendTable(axis) {
        const position = getPos();
        if (position === undefined) return;
        const node = view.state.doc.nodeAt(position);
        if (!node) return;
        const map = TableMap.get(node);
        const rect = { table: node, map, tableStart: position + 1, left: 0, top: 0, right: map.width, bottom: map.height };
        const transaction =
            axis === "column"
                ? addColumn(view.state.tr, rect, map.width)
                : addRow(view.state.tr, rect, map.height);
        view.dispatch(transaction);
        view.focus();
        if (axis === "column") {
            requestAnimationFrame(() => {
                viewport.scrollLeft = viewport.scrollWidth;
            });
        }
    }
    left.onclick = () => extendTable("column");
    bottom.onclick = () => extendTable("row");

    function closeMenu(restoreFocus = false) {
        if (!menu) return;
        menu.remove();
        menu = null;
        activeRow?.removeAttribute("data-writing-active-row");
        activeRow = null;
        menuTrigger?.setAttribute("aria-expanded", "false");
        if (restoreFocus) menuTrigger?.focus({ preventScroll: true });
        menuTrigger = null;
        document.removeEventListener("pointerdown", dismissOutside);
        window.removeEventListener("resize", repositionMenu);
        window.removeEventListener("scroll", repositionMenu, true);
    }

    function dismissOutside(event) {
        const target = event.target;
        if (!menu?.contains(target) && !menuTrigger?.contains(target)) closeMenu();
    }

    function repositionMenu() {
        if (!menu || !menuTrigger) return;
        const rect = (menuTrigger.firstElementChild ?? menuTrigger).getBoundingClientRect();
        const width = menu.offsetWidth;
        const posLeft = rect.left >= width + 12 ? rect.left - width - 6 : rect.right + 6;
        menu.style.left = `${Math.max(8, Math.min(posLeft, window.innerWidth - width - 8))}px`;
        menu.style.top = `${Math.max(8, Math.min(rect.top, window.innerHeight - menu.offsetHeight - 8))}px`;
    }

    function openMenu(row, trigger) {
        if (menuTrigger === trigger) {
            closeMenu(true);
            return;
        }
        closeMenu();
        activeRow = table.contentDOM.rows.item(row);
        activeRow?.setAttribute("data-writing-active-row", "");
        menuTrigger = trigger;
        trigger.setAttribute("aria-expanded", "true");
        const popup = document.createElement("div");
        popup.className = "writing-table-menu";
        popup.setAttribute("role", "menu");
        popup.setAttribute("aria-label", `Actions for row ${row + 1}`);
        menu = popup;

        function action(label, onSelect, disabled = false, danger = false) {
            const button = control(label, label, `writing-table-action${danger ? " writing-table-danger" : ""}`);
            button.setAttribute("role", "menuitem");
            button.disabled = disabled;
            button.onclick = onSelect;
            return button;
        }

        function finish(command) {
            closeMenu();
            applyToRow(row, command);
        }

        function separator() {
            const divider = document.createElement("hr");
            popup.append(divider);
        }

        const initial = table.node;
        popup.append(
            action("Copy row", async () => {
                const button = popup.querySelector("button");
                try {
                    await copyRow(initial.child(row));
                    if (menu === popup) closeMenu(true);
                } catch {
                    if (button && menu === popup) button.textContent = "Copy failed. Try again";
                }
            }),
        );
        separator();
        popup.append(
            action("Insert row above", () => finish(addRowBefore)),
            action("Insert row below", () => finish(addRowAfter)),
        );
        separator();
        popup.append(
            action("Move up", () => finish(moveTableRow({ from: row, to: row - 1 })), row === 0),
            action("Move down", () => finish(moveTableRow({ from: row, to: row + 1 })), row >= initial.childCount - 1),
        );
        separator();
        const format = document.createElement("div");
        format.hidden = true;
        format.setAttribute("role", "group");
        format.setAttribute("aria-label", "Row formatting");
        const formatTrigger = action("Format", () => {
            format.hidden = !format.hidden;
            formatTrigger.setAttribute("aria-expanded", String(!format.hidden));
            repositionMenu();
            if (!format.hidden) format.querySelector("button")?.focus();
        });
        formatTrigger.setAttribute("aria-expanded", "false");
        format.append(
            action("Bold", () => finish((state, dispatch) => formatRowMark(state, dispatch, "bold"))),
            action("Italic", () => finish((state, dispatch) => formatRowMark(state, dispatch, "italic"))),
            action("Underline", () => finish((state, dispatch) => formatRowMark(state, dispatch, "underline"))),
            action("Strikethrough", () => finish((state, dispatch) => formatRowMark(state, dispatch, "strike"))),
            action("Toggle header row", () => finish(toggleWritingHeaderRow)),
        );
        popup.append(formatTrigger, format);
        separator();
        popup.append(action("Delete row", () => finish(deleteRow), initial.childCount <= 1, true));
        popup.onkeydown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                closeMenu(true);
                return;
            }
            if (event.key === "Tab") {
                closeMenu(true);
                return;
            }
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            event.preventDefault();
            const items = Array.from(popup.querySelectorAll("button:not(:disabled)")).filter(
                (button) => !button.closest("[hidden]"),
            );
            const index = items.indexOf(document.activeElement);
            const next = (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
            items[next]?.focus();
        };
        document.body.append(popup);
        if (typeof popup.showPopover === "function") {
            popup.setAttribute("popover", "manual");
            try {
                popup.showPopover();
            } catch {
                // fallback to fixed
            }
        }
        repositionMenu();
        popup.querySelector("button")?.focus({ preventScroll: true });
        document.addEventListener("pointerdown", dismissOutside);
        window.addEventListener("resize", repositionMenu);
        window.addEventListener("scroll", repositionMenu, true);
    }

    function syncControls() {
        frame = 0;
        const rows = Array.from(table.contentDOM.rows);
        if (rail.childElementCount !== rows.length) {
            closeMenu();
            rail.replaceChildren(
                ...rows.map((_, index) => {
                    const button = control(`Row ${index + 1} actions`, "", "writing-table-row-action");
                    const icon = document.createElement("span");
                    icon.className = "writing-table-row-dots";
                    icon.setAttribute("aria-hidden", "true");
                    icon.textContent = "⋮";
                    button.append(icon);
                    button.setAttribute("aria-haspopup", "menu");
                    button.setAttribute("aria-expanded", "false");
                    button.onclick = () => openMenu(index, button);
                    return button;
                }),
            );
        }
        const railTop = rail.getBoundingClientRect().top;
        rows.forEach((row, index) => {
            const bounds = row.getBoundingClientRect();
            const button = rail.children[index];
            button.style.top = `${bounds.top - railTop}px`;
            button.style.height = `${bounds.height}px`;
        });
        syncScroll();
        repositionMenu();
    }

    function scheduleSync() {
        if (!frame) frame = requestAnimationFrame(syncControls);
    }
    const resize = new ResizeObserver(scheduleSync);
    resize.observe(viewport);
    resize.observe(table.table);
    scheduleSync();

    return {
        dom,
        contentDOM: table.contentDOM,
        update(node) {
            if (!table.update(node)) return false;
            scheduleSync();
            return true;
        },
        stopEvent: (event) => !viewport.contains(event.target),
        ignoreMutation: (mutation) => mutation.type !== "selection" && !table.contentDOM.contains(mutation.target),
        destroy() {
            closeMenu();
            resize.disconnect();
            cancelAnimationFrame(frame);
        },
    };
};

const formatRowMark = (state, dispatch, name) => {
    const mark = state.schema.marks[name];
    const selection = state.selection;
    if (!mark || !(selection instanceof CellSelection)) return false;
    const tr = state.tr;
    const allMarked = selection.ranges.every(({ $from, $to }) => state.doc.rangeHasMark($from.pos, $to.pos, mark));
    for (const { $from, $to } of selection.ranges) {
        if (allMarked) tr.removeMark($from.pos, $to.pos, mark);
        else tr.addMark($from.pos, $to.pos, mark.create());
    }
    dispatch?.(tr);
    return true;
};

export const toggleWritingHeaderRow = (state, dispatch) => {
    if (!(state.selection instanceof CellSelection) || !state.selection.isRowSelection()) return false;
    const { map, tableStart, ...bounds } = selectedRect(state);
    const cellPositions = map.cellsInRect(bounds).map((position) => tableStart + position);
    const types = tableNodeTypes(state.schema);
    const allHeaders = cellPositions.every((position) => state.doc.nodeAt(position)?.type === types.header_cell);
    const transaction = state.tr;
    for (const position of cellPositions) {
        transaction.setNodeMarkup(position, allHeaders ? types.cell : types.header_cell);
    }
    dispatch?.(transaction);
    return true;
};

export const moveWritingRow = (direction) => (state, dispatch) => {
    if (!isInTable(state)) return false;
    const { top, map } = selectedRect(state);
    const to = top + direction;
    return to >= 0 && to < map.height && moveTableRow({ from: top, to })(state, dispatch);
};
