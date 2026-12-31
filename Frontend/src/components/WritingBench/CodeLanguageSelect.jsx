import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Database, FileCode2, Sparkles } from "lucide-react";
import { writingCodeLanguages } from "./writingCode";

const languageLogos = import.meta.glob("./languageLogos/*.svg", {
    eager: true,
    import: "default",
    query: "?url",
});

function LanguageIcon({ language }) {
    const logo = languageLogos[`./languageLogos/${language}.svg`];
    const Icon = language === "" ? Sparkles : language === "sql" ? Database : FileCode2;
    return (
        <span aria-hidden="true" className="writing-language-icon" data-language={language}>
            {logo ? <img src={logo} alt="" draggable={false} /> : <Icon size={13} />}
        </span>
    );
}

const BASE_OPTIONS = writingCodeLanguages.map(([value, label]) => ({ value, label }));

export function CodeLanguageSelect({ value, onChange }) {
    const [open, setOpen] = useState(false);
    const [menuStyle, setMenuStyle] = useState({});
    const triggerRef = useRef(null);
    const menuRef = useRef(null);

    const existing = BASE_OPTIONS.find((opt) => opt.value === value);
    const options = existing ? BASE_OPTIONS : [...BASE_OPTIONS, { value, label: value || "Auto" }];
    const selected = existing ?? { value, label: value || "Auto" };

    useEffect(() => {
        if (!open) return;
        const position = () => {
            const rect = triggerRef.current?.getBoundingClientRect();
            if (!rect) return;
            const width = 200;
            const below = window.innerHeight - rect.bottom - 10;
            const openAbove = below < 220 && rect.top > below;
            setMenuStyle({
                position: "fixed",
                width,
                left: Math.min(window.innerWidth - width - 10, Math.max(10, rect.right - width)),
                top: openAbove ? undefined : rect.bottom + 6,
                bottom: openAbove ? window.innerHeight - rect.top + 6 : undefined,
                maxHeight: Math.min(280, Math.max(140, openAbove ? rect.top - 16 : below)),
                zIndex: 10020,
            });
        };
        position();
        const onPointerDown = (event) => {
            if (!menuRef.current?.contains(event.target) && !triggerRef.current?.contains(event.target)) {
                setOpen(false);
            }
        };
        const onKey = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                setOpen(false);
                triggerRef.current?.focus();
            }
        };
        document.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("keydown", onKey);
        window.addEventListener("resize", position);
        window.addEventListener("scroll", position, true);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("keydown", onKey);
            window.removeEventListener("resize", position);
            window.removeEventListener("scroll", position, true);
        };
    }, [open]);

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={`Code language: ${selected.label}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setOpen((prev) => !prev)}
                className="writing-language-trigger inline-flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-semibold transition-colors cursor-pointer"
            >
                <LanguageIcon language={value} />
                <span>{selected.label}</span>
                <ChevronDown size={13} aria-hidden="true" className="writing-language-chevron opacity-70" />
            </button>

            {open && createPortal(
                <div
                    ref={menuRef}
                    role="listbox"
                    aria-label="Select code language"
                    style={menuStyle}
                    className="writing-language-menu overflow-y-auto rounded-xl p-1.5"
                >
                    {options.map((opt) => {
                        const active = opt.value === value;
                        return (
                            <button
                                key={opt.value || "__auto"}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => {
                                    onChange(opt.value);
                                    setOpen(false);
                                    triggerRef.current?.focus();
                                }}
                                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                                    active
                                        ? "bg-white/[0.14] text-white"
                                        : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                                }`}
                            >
                                <LanguageIcon language={opt.value} />
                                <span className="flex-1 truncate">{opt.label}</span>
                                {active && <Check size={13} className="text-white shrink-0" />}
                            </button>
                        );
                    })}
                </div>,
                document.body,
            )}
        </>
    );
}
