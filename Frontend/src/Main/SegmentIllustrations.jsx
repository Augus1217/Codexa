import React, { useId } from "react";

const WHITE = "#FFFFFF";
const SECONDARY = "rgba(255, 255, 255, 0.45)";
const GUIDE = "rgba(255, 255, 255, 0.12)";
const GUIDE_SOFT = "rgba(255, 255, 255, 0.22)";
const GLASS = "rgba(255, 255, 255, 0.06)";
const SURFACE = "#090909";

/**
 * Shared radial spotlight that stays ultra-subtle at rest and gently
 * brightens on card hover (via parent `.group` in Main2.jsx).
 * Uses opacity transition only so it stays strictly GPU-composited.
 */
const Spotlight = () => (
    <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
    >
        <div
            className="absolute inset-0"
            style={{
                background:
                    "radial-gradient(circle at 50% 48%, rgba(255, 255, 255, 0.045) 0%, rgba(255, 255, 255, 0.015) 36%, transparent 68%)",
            }}
        />
        <div
            className="absolute inset-0 opacity-0 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 motion-reduce:transition-none"
            style={{
                background:
                    "radial-gradient(circle at 50% 48%, rgba(255, 255, 255, 0.095) 0%, rgba(255, 255, 255, 0.03) 38%, transparent 70%)",
            }}
        />
    </div>
);

const IllustrationFrame = ({ children }) => (
    <div className="relative w-full h-full flex items-center justify-center">
        <Spotlight />
        <div className="relative z-10 w-full h-full flex items-center justify-center">
            {children}
        </div>
    </div>
);

/* =====================================================================
   1. Project Management
   - Hover: Kanban card lifts from col 1, arcs into col 2 & settles
   - Hover: AI-verified shield checkmark draws in + soft ripple ring
   - Hover: Bottom progress bar advances + white shimmer sweep
   ===================================================================== */
export const ProjectManagementSVG = () => {
    const uid = useId().replace(/:/g, "");
    const barClipId = `pm-bar-${uid}`;
    const shadowId = `pm-lift-${uid}`;

    return (
        <IllustrationFrame>
            <svg
                viewBox="0 0 420 420"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="w-full h-full max-w-[360px] max-h-[360px] select-none overflow-visible"
            >
                <defs>
                    <clipPath id={barClipId}>
                        <rect x="18" y="20" width="184" height="6" rx="3" />
                    </clipPath>
                    <linearGradient id={shadowId} x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                        <stop offset="50%" stopColor="rgba(255,255,255,0.85)" />
                        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                    </linearGradient>
                </defs>

                {/* Subtle structural orbital tracks */}
                <circle
                    cx="210"
                    cy="208"
                    r="156"
                    stroke={GUIDE}
                    strokeWidth="0.75"
                    strokeDasharray="3 5"
                    vectorEffect="non-scaling-stroke"
                />
                <path
                    d="M78 312 A168 168 0 0 1 116 84"
                    stroke={GUIDE_SOFT}
                    strokeWidth="0.75"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                />
                <path
                    d="M338 96 A168 168 0 0 1 352 308"
                    stroke={GUIDE_SOFT}
                    strokeWidth="0.75"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                />

                {/* Top curved dependency guide + subtle ambient pulse */}
                <path
                    d="M114 96 C158 50, 268 48, 324 94"
                    stroke={GUIDE_SOFT}
                    strokeWidth="0.75"
                    strokeDasharray="3 5"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                />
                <path
                    d="M114 96 C158 50, 268 48, 324 94"
                    stroke={WHITE}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    pathLength="100"
                    strokeDasharray="0.1 99.9"
                    className="pm-arc-packet"
                    vectorEffect="non-scaling-stroke"
                />

                {/* Main Kanban Board */}
                <g transform="translate(64, 114)">
                    <rect
                        x="0"
                        y="0"
                        width="292"
                        height="182"
                        rx="14"
                        fill={SURFACE}
                        stroke={WHITE}
                        strokeWidth="1.25"
                        strokeOpacity="0.88"
                        vectorEffect="non-scaling-stroke"
                    />
                    {/* Top subtle inner glass header */}
                    <path
                        d="M1 14 A13 13 0 0 1 14 1 H278 A13 13 0 0 1 291 14 V30 H1 Z"
                        fill={GLASS}
                    />
                    <line
                        x1="0"
                        y1="30"
                        x2="292"
                        y2="30"
                        stroke={GUIDE_SOFT}
                        strokeWidth="0.75"
                        vectorEffect="non-scaling-stroke"
                    />

                    {/* Window controls */}
                    <circle cx="16" cy="15.5" r="2.6" fill={WHITE} />
                    <circle cx="27" cy="15.5" r="2.6" stroke={SECONDARY} strokeWidth="1" vectorEffect="non-scaling-stroke" />
                    <circle cx="38" cy="15.5" r="2.6" stroke={GUIDE_SOFT} strokeWidth="1" vectorEffect="non-scaling-stroke" />
                    <rect
                        x="212"
                        y="10.5"
                        width="64"
                        height="10"
                        rx="5"
                        fill={GLASS}
                        stroke={GUIDE_SOFT}
                        strokeWidth="0.75"
                        vectorEffect="non-scaling-stroke"
                    />

                    {/* Column guide dividers */}
                    <line
                        x1="97"
                        y1="30"
                        x2="97"
                        y2="182"
                        stroke={GUIDE}
                        strokeWidth="0.75"
                        strokeDasharray="3 4"
                        vectorEffect="non-scaling-stroke"
                    />
                    <line
                        x1="195"
                        y1="30"
                        x2="195"
                        y2="182"
                        stroke={GUIDE}
                        strokeWidth="0.75"
                        strokeDasharray="3 4"
                        vectorEffect="non-scaling-stroke"
                    />

                    {/* Column headers */}
                    <rect x="14" y="44" width="32" height="5" rx="2.5" fill={SECONDARY} />
                    <rect x="111" y="44" width="38" height="5" rx="2.5" fill={WHITE} />
                    <rect x="209" y="44" width="30" height="5" rx="2.5" fill={SECONDARY} />
                    <circle cx="79" cy="46.5" r="2.4" fill={SECONDARY} />
                    <circle cx="177" cy="46.5" r="2.4" fill={WHITE} />
                    <circle cx="274" cy="46.5" r="2.4" stroke={SECONDARY} strokeWidth="1" vectorEffect="non-scaling-stroke" />

                    {/* Col 1 Slot 1: Origin dashed placeholder (revealed once card lifts) */}
                    <rect
                        x="12"
                        y="62"
                        width="73"
                        height="46"
                        rx="8"
                        fill="rgba(255,255,255,0.02)"
                        stroke={GUIDE_SOFT}
                        strokeWidth="0.75"
                        strokeDasharray="3 3"
                        vectorEffect="non-scaling-stroke"
                    />

                    {/* Col 1 Slot 2: Secondary backlog card */}
                    <rect
                        x="12"
                        y="118"
                        width="73"
                        height="48"
                        rx="8"
                        fill={SURFACE}
                        stroke={SECONDARY}
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                    />
                    <rect x="21" y="130" width="42" height="4.5" rx="2.25" fill={SECONDARY} />
                    <rect x="21" y="140" width="52" height="3.5" rx="1.75" fill={GUIDE_SOFT} />
                    <circle cx="25" cy="154" r="3" stroke={GUIDE_SOFT} strokeWidth="0.9" vectorEffect="non-scaling-stroke" />

                    {/* Col 2 Slot 1: Destination dashed target slot */}
                    <rect
                        x="109"
                        y="62"
                        width="74"
                        height="46"
                        rx="8"
                        fill={GLASS}
                        stroke={GUIDE_SOFT}
                        strokeWidth="0.75"
                        strokeDasharray="3 3"
                        className="pm-target-slot"
                        vectorEffect="non-scaling-stroke"
                    />

                    {/* Col 2 Slot 2: Active secondary task */}
                    <rect
                        x="109"
                        y="118"
                        width="74"
                        height="48"
                        rx="8"
                        fill={SURFACE}
                        stroke={SECONDARY}
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                    />
                    <rect x="118" y="130" width="38" height="4.5" rx="2.25" fill={WHITE} fillOpacity="0.82" />
                    <rect x="118" y="140" width="52" height="3.5" rx="1.75" fill={GUIDE_SOFT} />
                    <rect x="118" y="150" width="24" height="7" rx="3.5" fill={GLASS} stroke={GUIDE_SOFT} strokeWidth="0.75" vectorEffect="non-scaling-stroke" />

                    {/* Col 3 Slot 1: Verified task */}
                    <rect
                        x="207"
                        y="62"
                        width="73"
                        height="46"
                        rx="8"
                        fill={SURFACE}
                        stroke={SECONDARY}
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                    />
                    <circle cx="222" cy="85" r="7" fill={WHITE} />
                    <path
                        d="M218.5 85 L221 87.5 L225.8 82.4"
                        stroke={SURFACE}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                    <rect x="235" y="78" width="34" height="4.5" rx="2.25" fill={WHITE} fillOpacity="0.88" />
                    <rect x="235" y="88" width="25" height="3.5" rx="1.75" fill={GUIDE_SOFT} />

                    {/* Col 3 Slot 2: Done task */}
                    <rect
                        x="207"
                        y="118"
                        width="73"
                        height="48"
                        rx="8"
                        fill={SURFACE}
                        stroke={GUIDE_SOFT}
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                    />
                    <circle cx="222" cy="142" r="7" stroke={SECONDARY} strokeWidth="1" vectorEffect="non-scaling-stroke" />
                    <path
                        d="M218.5 142 L221 144.5 L225.8 139.4"
                        stroke={SECONDARY}
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                    <rect x="235" y="135" width="32" height="4.5" rx="2.25" fill={SECONDARY} />
                    <rect x="235" y="145" width="22" height="3.5" rx="1.75" fill={GUIDE} />

                    {/* Transferring Focal Card (Col 1 Slot 1 -> arcs into Col 2 Slot 1 on hover) */}
                    <g transform="translate(12, 62)">
                        <g className="pm-transfer-card" style={{ transformOrigin: "36.5px 23px" }}>
                            {/* Soft composited elevation shadow (fades in on lift) */}
                            <rect
                                x="-2"
                                y="4"
                                width="77"
                                height="48"
                                rx="10"
                                fill="#000000"
                                opacity="0.65"
                                className="pm-card-shadow"
                            />
                            <rect
                                x="0"
                                y="0"
                                width="73"
                                height="46"
                                rx="8"
                                fill={WHITE}
                            />
                            <rect x="9" y="10" width="40" height="5" rx="2.5" fill={SURFACE} />
                            <rect x="9" y="20" width="53" height="3.5" rx="1.75" fill="rgba(9,9,11,0.42)" />
                            <rect x="9" y="30" width="26" height="8" rx="4" fill={SURFACE} />
                            <circle cx="59" cy="34" r="3.6" fill="rgba(9,9,11,0.22)" />
                        </g>
                    </g>
                </g>

                {/* Bottom Sprint / Milestone Progress Track */}
                <g transform="translate(78, 318)">
                    <rect
                        x="0"
                        y="0"
                        width="264"
                        height="46"
                        rx="12"
                        fill={SURFACE}
                        stroke={WHITE}
                        strokeWidth="1.25"
                        strokeOpacity="0.82"
                        vectorEffect="non-scaling-stroke"
                    />
                    <line x1="66" y1="8" x2="66" y2="38" stroke={GUIDE} strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
                    <line x1="132" y1="8" x2="132" y2="38" stroke={GUIDE} strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
                    <line x1="198" y1="8" x2="198" y2="38" stroke={GUIDE} strokeWidth="0.75" vectorEffect="non-scaling-stroke" />

                    {/* Track rail */}
                    <rect
                        x="18"
                        y="20"
                        width="184"
                        height="6"
                        rx="3"
                        fill={GLASS}
                        stroke={GUIDE_SOFT}
                        strokeWidth="0.75"
                        vectorEffect="non-scaling-stroke"
                    />

                    {/* Progress fill + shimmer sweep */}
                    <g clipPath={`url(#${barClipId})`}>
                        <rect
                            x="18"
                            y="20"
                            width="184"
                            height="6"
                            rx="3"
                            fill={WHITE}
                            className="pm-progress-fill"
                            style={{ transformOrigin: "18px 23px" }}
                        />
                        <g className="pm-progress-shimmer">
                            <rect
                                x="-46"
                                y="14"
                                width="56"
                                height="18"
                                fill={`url(#${shadowId})`}
                                transform="skewX(-20)"
                            />
                        </g>
                    </g>

                    {/* Milestone diamond */}
                    <g transform="translate(232, 23)">
                        <g className="seg-idle-float-c">
                            <rect
                                x="-7.5"
                                y="-7.5"
                                width="15"
                                height="15"
                                rx="2.5"
                                fill={WHITE}
                                transform="rotate(45)"
                            />
                            <circle cx="0" cy="0" r="2.5" fill={SURFACE} />
                        </g>
                    </g>
                </g>

                {/* Top-Right AI-Verified Milestone Shield Badge */}
                <g transform="translate(334, 92)">
                    <g className="seg-idle-float-a">
                        {/* Expanding ripple ring on hover */}
                        <circle
                            cx="0"
                            cy="0"
                            r="22"
                            stroke={WHITE}
                            strokeWidth="1.25"
                            className="pm-verify-ripple"
                            style={{ transformOrigin: "0px 0px" }}
                            vectorEffect="non-scaling-stroke"
                        />
                        <circle
                            cx="0"
                            cy="0"
                            r="23"
                            fill={SURFACE}
                            stroke={WHITE}
                            strokeWidth="1.25"
                            vectorEffect="non-scaling-stroke"
                        />
                        <circle cx="0" cy="0" r="17.5" fill={WHITE} />
                        <path
                            d="M0 -8.5 L8 -5.4 V1 C8 5.6 4.6 9.1 0 10.6 C-4.6 9.1 -8 5.6 -8 1 V-5.4 Z"
                            fill={SURFACE}
                        />
                        <path
                            d="M-3.5 0.5 L-1 3 L3.8 -2.3"
                            stroke={WHITE}
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            pathLength="100"
                            className="pm-verify-check"
                            vectorEffect="non-scaling-stroke"
                        />
                    </g>
                </g>

                {/* Top-Left Owner Node */}
                <g transform="translate(96, 90)">
                    <g className="seg-idle-float-b">
                        <circle
                            cx="0"
                            cy="0"
                            r="18"
                            fill={SURFACE}
                            stroke={SECONDARY}
                            strokeWidth="1.25"
                            vectorEffect="non-scaling-stroke"
                        />
                        <circle cx="0" cy="-3.5" r="4.8" fill={WHITE} />
                        <path
                            d="M-8.5 9.5 C-8.2 4.8 8.2 4.8 8.5 9.5"
                            stroke={WHITE}
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            vectorEffect="non-scaling-stroke"
                        />
                    </g>
                </g>

                {/* Minimal crosshair / precision editorial accents */}
                <g stroke={SECONDARY} strokeWidth="1" strokeLinecap="round" vectorEffect="non-scaling-stroke">
                    <path d="M46 154 H52 M49 151 V157" className="seg-idle-twinkle-a" />
                    <path d="M372 246 H378 M375 243 V249" className="seg-idle-twinkle-b" />
                </g>
                <circle cx="176" cy="58" r="1.8" fill={WHITE} fillOpacity="0.65" className="seg-idle-twinkle-b" />
            </svg>
        </IllustrationFrame>
    );
};

/* =====================================================================
   2. DevConnect
   - Idle: Calm alternating presence halos + slow orbital drift packets
   - Hover: Faster glowing 2px packets, elastic typing dots, code line reveal
   ===================================================================== */
export const DevConnectSVG = () => (
    <IllustrationFrame>
        <svg
            viewBox="0 0 420 420"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="w-full h-full max-w-[360px] max-h-[360px] select-none overflow-visible"
        >
            {/* Outer architectural orbital tracks */}
            <circle
                cx="210"
                cy="210"
                r="146"
                stroke={GUIDE}
                strokeWidth="0.75"
                strokeDasharray="3 5"
                vectorEffect="non-scaling-stroke"
            />
            <circle
                cx="210"
                cy="210"
                r="112"
                stroke={GUIDE_SOFT}
                strokeWidth="0.75"
                strokeDasharray="4 6"
                className="dc-orbit-ring"
                style={{ transformOrigin: "210px 210px" }}
                vectorEffect="non-scaling-stroke"
            />
            <circle cx="210" cy="210" r="76" fill={GLASS} />

            {/* Curved node-to-node orbital paths + glowing 2px white packets */}
            {/* Arc 1: top-left -> top-right */}
            <path
                d="M134 94 A118 118 0 0 1 286 94"
                stroke={GUIDE_SOFT}
                strokeWidth="0.75"
                strokeDasharray="3 5"
                vectorEffect="non-scaling-stroke"
            />
            <path
                d="M134 94 A118 118 0 0 1 286 94"
                stroke={WHITE}
                strokeWidth="8"
                strokeOpacity="0.2"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="0.1 99.9"
                className="dc-packet-1"
            />
            <path
                d="M134 94 A118 118 0 0 1 286 94"
                stroke={WHITE}
                strokeWidth="3.2"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="0.1 99.9"
                className="dc-packet-1"
            />

            {/* Arc 2: top-right -> bottom-center */}
            <path
                d="M322 134 A142 142 0 0 1 240 318"
                stroke={GUIDE_SOFT}
                strokeWidth="0.75"
                strokeDasharray="3 5"
                vectorEffect="non-scaling-stroke"
            />
            <path
                d="M322 134 A142 142 0 0 1 240 318"
                stroke={WHITE}
                strokeWidth="8"
                strokeOpacity="0.2"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="0.1 99.9"
                className="dc-packet-2"
            />
            <path
                d="M322 134 A142 142 0 0 1 240 318"
                stroke={WHITE}
                strokeWidth="3.2"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="0.1 99.9"
                className="dc-packet-2"
            />

            {/* Arc 3: bottom-center -> top-left */}
            <path
                d="M180 318 A142 142 0 0 1 98 134"
                stroke={GUIDE_SOFT}
                strokeWidth="0.75"
                strokeDasharray="3 5"
                vectorEffect="non-scaling-stroke"
            />
            <path
                d="M180 318 A142 142 0 0 1 98 134"
                stroke={WHITE}
                strokeWidth="8"
                strokeOpacity="0.2"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="0.1 99.9"
                className="dc-packet-3"
            />
            <path
                d="M180 318 A142 142 0 0 1 98 134"
                stroke={WHITE}
                strokeWidth="3.2"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="0.1 99.9"
                className="dc-packet-3"
            />

            {/* Radial guide spokes to hub */}
            <line x1="136" y1="128" x2="174" y2="170" stroke={GUIDE} strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
            <line x1="284" y1="128" x2="246" y2="170" stroke={GUIDE} strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
            <line x1="210" y1="254" x2="210" y2="298" stroke={GUIDE} strokeWidth="0.75" vectorEffect="non-scaling-stroke" />

            {/* Back dark <> code bubble */}
            <g transform="translate(114, 150)">
                <g className="seg-idle-float-c">
                    <path
                        d="M14 0 H120 A14 14 0 0 1 134 14 V52 A14 14 0 0 1 120 66 H36 L16 82 V66 H14 A14 14 0 0 1 0 52 V14 A14 14 0 0 1 14 0 Z"
                        fill={SURFACE}
                        stroke={WHITE}
                        strokeWidth="1.25"
                        strokeOpacity="0.88"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                    {/* <> code glyph */}
                    <path
                        d="M22 25 L16 31 L22 37"
                        stroke={WHITE}
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                    <path
                        d="M30 25 L36 31 L30 37"
                        stroke={WHITE}
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                    {/* Sequentially revealing code lines on hover */}
                    <rect
                        x="46"
                        y="22"
                        width="64"
                        height="4.5"
                        rx="2.25"
                        fill={WHITE}
                        className="dc-code-line-1"
                        style={{ transformOrigin: "46px 24px" }}
                    />
                    <rect
                        x="46"
                        y="33"
                        width="44"
                        height="4"
                        rx="2"
                        fill={SECONDARY}
                        className="dc-code-line-2"
                        style={{ transformOrigin: "46px 35px" }}
                    />
                    <rect
                        x="20"
                        y="46"
                        width="72"
                        height="3.8"
                        rx="1.9"
                        fill={GUIDE_SOFT}
                        className="dc-code-line-3"
                        style={{ transformOrigin: "20px 48px" }}
                    />
                    {/* Blinking cursor */}
                    <rect
                        x="97"
                        y="44"
                        width="2"
                        height="8"
                        rx="1"
                        fill={WHITE}
                        className="dc-cursor"
                    />
                </g>
            </g>

            {/* Front white live-typing bubble */}
            <g transform="translate(186, 206)">
                <g className="seg-idle-float-a">
                    <path
                        d="M14 0 H106 A14 14 0 0 1 120 14 V40 A14 14 0 0 1 106 54 H104 V70 L82 54 H14 A14 14 0 0 1 0 40 V14 A14 14 0 0 1 14 0 Z"
                        fill={WHITE}
                        stroke={SURFACE}
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                    <circle cx="42" cy="27" r="4.6" fill={SURFACE} className="dc-dot-1" />
                    <circle cx="60" cy="27" r="4.6" fill={SURFACE} className="dc-dot-2" />
                    <circle cx="78" cy="27" r="4.6" fill={SURFACE} className="dc-dot-3" />
                </g>
            </g>

            {/* Developer Node 1 (top-left) */}
            <g transform="translate(108, 108)">
                <circle
                    cx="0"
                    cy="0"
                    r="28"
                    stroke={WHITE}
                    strokeWidth="1"
                    className="dc-halo-1"
                    style={{ transformOrigin: "0px 0px" }}
                    vectorEffect="non-scaling-stroke"
                />
                <g className="seg-idle-float-b">
                    <circle
                        cx="0"
                        cy="0"
                        r="28"
                        fill={SURFACE}
                        stroke={WHITE}
                        strokeWidth="1.25"
                        vectorEffect="non-scaling-stroke"
                    />
                    <circle cx="0" cy="-6" r="7.5" fill={WHITE} />
                    <path d="M-13.5 15.5 C-12.5 6 12.5 6 13.5 15.5" fill={WHITE} />
                    <circle cx="19" cy="-19" r="5" fill={WHITE} stroke={SURFACE} strokeWidth="2" />
                </g>
            </g>

            {/* Developer Node 2 (top-right) */}
            <g transform="translate(312, 108)">
                <circle
                    cx="0"
                    cy="0"
                    r="28"
                    stroke={SECONDARY}
                    strokeWidth="1"
                    className="dc-halo-2"
                    style={{ transformOrigin: "0px 0px" }}
                    vectorEffect="non-scaling-stroke"
                />
                <g className="seg-idle-float-a">
                    <circle
                        cx="0"
                        cy="0"
                        r="28"
                        fill={SURFACE}
                        stroke={WHITE}
                        strokeWidth="1.25"
                        vectorEffect="non-scaling-stroke"
                    />
                    <circle cx="0" cy="-6" r="7.5" stroke={WHITE} strokeWidth="1.25" fill={SURFACE} vectorEffect="non-scaling-stroke" />
                    <path
                        d="M-13.5 15.5 C-12 6.5 12 6.5 13.5 15.5"
                        stroke={WHITE}
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        fill="none"
                        vectorEffect="non-scaling-stroke"
                    />
                    <circle cx="-19" cy="-19" r="5" fill={WHITE} stroke={SURFACE} strokeWidth="2" />
                </g>
            </g>

            {/* Developer Node 3 (bottom-center) */}
            <g transform="translate(210, 326)">
                <circle
                    cx="0"
                    cy="0"
                    r="29"
                    stroke={WHITE}
                    strokeWidth="1"
                    className="dc-halo-3"
                    style={{ transformOrigin: "0px 0px" }}
                    vectorEffect="non-scaling-stroke"
                />
                <g className="seg-idle-float-c">
                    <circle cx="0" cy="0" r="29" fill={WHITE} />
                    <circle cx="0" cy="0" r="24" fill={SURFACE} />
                    <circle cx="0" cy="-6" r="7.2" fill={WHITE} />
                    <path
                        d="M-12.5 14.5 C-11 6 11 6 12.5 14.5"
                        stroke={WHITE}
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        fill="none"
                        vectorEffect="non-scaling-stroke"
                    />
                    <circle cx="21" cy="-18" r="7" fill={WHITE} stroke={SURFACE} strokeWidth="2" />
                    <path
                        d="M18 -18 L20.2 -15.8 L24.2 -20"
                        stroke={SURFACE}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                </g>
            </g>

            {/* Minimal link pill on top arc */}
            <g transform="translate(210, 72)">
                <rect
                    x="-16"
                    y="-10"
                    width="32"
                    height="20"
                    rx="10"
                    fill={SURFACE}
                    stroke={SECONDARY}
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                />
                <circle cx="-5.5" cy="0" r="2.4" fill={WHITE} />
                <circle cx="5.5" cy="0" r="2.4" stroke={WHITE} strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <line x1="-2.8" y1="0" x2="2.8" y2="0" stroke={SECONDARY} strokeWidth="1" vectorEffect="non-scaling-stroke" />
            </g>

            {/* Precision editorial accents */}
            <g stroke={SECONDARY} strokeWidth="1" strokeLinecap="round" vectorEffect="non-scaling-stroke">
                <path d="M44 198 H50 M47 195 V201" className="seg-idle-twinkle-a" />
                <path d="M368 206 H374 M371 203 V209" className="seg-idle-twinkle-b" />
            </g>
            <circle cx="152" cy="356" r="1.8" fill={WHITE} fillOpacity="0.6" className="seg-idle-twinkle-a" />
        </svg>
    </IllustrationFrame>
);

/* =====================================================================
   3. Dev Diary
   - Hover: Sequential checkbox ticks (stroke-dashoffset) + dimming text
   - Idle: Calendar active date soft pulse; focus target counter-rotation
   - Hover: Floating pencil tilts and glides smoothly toward the note
   ===================================================================== */
export const DevDiarySVG = () => (
    <IllustrationFrame>
        <svg
            viewBox="0 0 420 420"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="w-full h-full max-w-[360px] max-h-[360px] select-none overflow-visible"
        >
            {/* Subtle orbital backing guide */}
            <circle cx="210" cy="212" r="146" fill={GLASS} />
            <circle
                cx="210"
                cy="212"
                r="156"
                stroke={GUIDE}
                strokeWidth="0.75"
                strokeDasharray="3 5"
                vectorEffect="non-scaling-stroke"
            />

            {/* Back stacked page */}
            <rect
                x="92"
                y="88"
                width="194"
                height="246"
                rx="14"
                fill={SURFACE}
                stroke={GUIDE_SOFT}
                strokeWidth="1"
                transform="rotate(-4 189 211)"
                vectorEffect="non-scaling-stroke"
            />

            {/* Main Block-Editor Note Sheet */}
            <g transform="translate(106, 92)">
                <rect
                    x="0"
                    y="0"
                    width="194"
                    height="242"
                    rx="14"
                    fill={SURFACE}
                    stroke={WHITE}
                    strokeWidth="1.25"
                    strokeOpacity="0.9"
                    vectorEffect="non-scaling-stroke"
                />
                {/* Crisp white notebook header bar */}
                <path
                    d="M0 14 A14 14 0 0 1 14 0 H180 A14 14 0 0 1 194 14 V34 H0 Z"
                    fill={WHITE}
                />
                <rect x="16" y="12" width="72" height="10" rx="5" fill={SURFACE} />
                <circle cx="163" cy="17" r="3" fill={SURFACE} />
                <circle cx="176" cy="17" r="3" fill="rgba(9,9,11,0.32)" />

                {/* Folder breadcrumb */}
                <path
                    d="M18 50 H32 L36 54 H50 V65 H18 Z"
                    stroke={SECONDARY}
                    strokeWidth="1"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                />
                <rect x="59" y="55" width="44" height="4.5" rx="2.25" fill={SECONDARY} />

                {/* Note title + blinking caret */}
                <rect x="18" y="80" width="118" height="8" rx="4" fill={WHITE} />
                <rect x="142" y="78" width="2.4" height="12" rx="1.2" fill={WHITE} className="dd-caret" />

                {/* Checklist Row 1 */}
                <g transform="translate(18, 108)">
                    <rect
                        x="0"
                        y="0"
                        width="16"
                        height="16"
                        rx="4"
                        fill={SURFACE}
                        stroke={SECONDARY}
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                    />
                    <rect x="0" y="0" width="16" height="16" rx="4" fill={WHITE} className="dd-box-1" />
                    <path
                        d="M4.2 8.2 L6.8 10.8 L12 5.4"
                        stroke={SURFACE}
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        pathLength="100"
                        className="dd-check-1"
                        vectorEffect="non-scaling-stroke"
                    />
                    <rect x="25" y="5.5" width="104" height="5" rx="2.5" fill={WHITE} className="dd-text-1" />
                </g>

                {/* Checklist Row 2 */}
                <g transform="translate(18, 136)">
                    <rect
                        x="0"
                        y="0"
                        width="16"
                        height="16"
                        rx="4"
                        fill={SURFACE}
                        stroke={SECONDARY}
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                    />
                    <rect x="0" y="0" width="16" height="16" rx="4" fill={WHITE} className="dd-box-2" />
                    <path
                        d="M4.2 8.2 L6.8 10.8 L12 5.4"
                        stroke={SURFACE}
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        pathLength="100"
                        className="dd-check-2"
                        vectorEffect="non-scaling-stroke"
                    />
                    <rect x="25" y="5.5" width="82" height="5" rx="2.5" fill={WHITE} fillOpacity="0.88" className="dd-text-2" />
                </g>

                {/* Checklist Row 3 */}
                <g transform="translate(18, 164)">
                    <rect
                        x="0"
                        y="0"
                        width="16"
                        height="16"
                        rx="4"
                        fill={SURFACE}
                        stroke={SECONDARY}
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                    />
                    <rect x="0" y="0" width="16" height="16" rx="4" fill={WHITE} className="dd-box-3" />
                    <path
                        d="M4.2 8.2 L6.8 10.8 L12 5.4"
                        stroke={SURFACE}
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        pathLength="100"
                        className="dd-check-3"
                        vectorEffect="non-scaling-stroke"
                    />
                    <rect x="25" y="5.5" width="96" height="5" rx="2.5" fill={WHITE} fillOpacity="0.72" className="dd-text-3" />
                </g>

                {/* Embedded code block */}
                <rect
                    x="18"
                    y="194"
                    width="158"
                    height="32"
                    rx="7"
                    fill={GLASS}
                    stroke={GUIDE_SOFT}
                    strokeWidth="0.75"
                    vectorEffect="non-scaling-stroke"
                />
                <rect x="28" y="203" width="44" height="4" rx="2" fill={WHITE} fillOpacity="0.78" />
                <rect x="78" y="203" width="26" height="4" rx="2" fill={SECONDARY} />
                <rect x="28" y="214" width="88" height="4" rx="2" fill={GUIDE_SOFT} />
            </g>

            {/* Note -> Issue dashed conversion guide */}
            <path
                d="M300 246 C328 246, 336 226, 342 206"
                stroke={GUIDE_SOFT}
                strokeWidth="0.75"
                strokeDasharray="3 4"
                vectorEffect="non-scaling-stroke"
            />
            <path
                d="M300 246 C328 246, 336 226, 342 206"
                stroke={WHITE}
                strokeWidth="2.4"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="0.1 99.9"
                className="dd-note-packet"
            />

            {/* Floating Mini Calendar Grid (Top-Right) */}
            <g transform="translate(264, 72)">
                <g className="seg-idle-float-b">
                    <rect
                        x="0"
                        y="8"
                        width="96"
                        height="90"
                        rx="12"
                        fill={SURFACE}
                        stroke={WHITE}
                        strokeWidth="1.25"
                        vectorEffect="non-scaling-stroke"
                    />
                    <rect x="24" y="0" width="5" height="15" rx="2.5" fill={WHITE} />
                    <rect x="67" y="0" width="5" height="15" rx="2.5" fill={WHITE} />
                    <line x1="0" y1="28" x2="96" y2="28" stroke={GUIDE_SOFT} strokeWidth="0.75" vectorEffect="non-scaling-stroke" />

                    {[0, 1, 2, 3].map((col) =>
                        [0, 1, 2].map((row) => {
                            const isActive = col === 2 && row === 1;
                            const x = 14 + col * 18;
                            const y = 40 + row * 17;
                            if (isActive) {
                                return (
                                    <g key={`${col}-${row}`}>
                                        <rect
                                            x={x - 2}
                                            y={y - 2}
                                            width="15"
                                            height="14"
                                            rx="4.5"
                                            stroke={WHITE}
                                            strokeWidth="0.9"
                                            className="dd-date-halo"
                                            style={{ transformOrigin: `${x + 5.5}px ${y + 5}px` }}
                                            vectorEffect="non-scaling-stroke"
                                        />
                                        <rect
                                            x={x}
                                            y={y}
                                            width="11"
                                            height="10"
                                            rx="3"
                                            fill={WHITE}
                                            className="dd-date-pulse"
                                        />
                                    </g>
                                );
                            }
                            return (
                                <rect
                                    key={`${col}-${row}`}
                                    x={x}
                                    y={y}
                                    width="11"
                                    height="10"
                                    rx="3"
                                    fill={col + row === 2 ? SECONDARY : GUIDE}
                                />
                            );
                        })
                    )}
                </g>
            </g>

            {/* Focus Target Concentric Rings (counter-rotating slowly) */}
            <g transform="translate(94, 294)">
                <circle
                    cx="0"
                    cy="0"
                    r="42"
                    fill={SURFACE}
                    stroke={WHITE}
                    strokeWidth="1.25"
                    strokeOpacity="0.85"
                    vectorEffect="non-scaling-stroke"
                />
                {/* Outer ring rotating clockwise */}
                <circle
                    cx="0"
                    cy="0"
                    r="33"
                    stroke={SECONDARY}
                    strokeWidth="1.25"
                    strokeDasharray="16 8 4 8"
                    strokeLinecap="round"
                    className="dd-ring-cw"
                    style={{ transformOrigin: "0px 0px" }}
                    vectorEffect="non-scaling-stroke"
                />
                {/* Middle ring rotating counter-clockwise */}
                <circle
                    cx="0"
                    cy="0"
                    r="22"
                    stroke={WHITE}
                    strokeWidth="1.25"
                    strokeDasharray="24 10"
                    strokeLinecap="round"
                    className="dd-ring-ccw"
                    style={{ transformOrigin: "0px 0px" }}
                    vectorEffect="non-scaling-stroke"
                />
                <circle cx="0" cy="0" r="11" stroke={GUIDE_SOFT} strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
                <circle cx="0" cy="0" r="4.2" fill={WHITE} />
            </g>

            {/* Floating Issue Ticket Chip (Right) */}
            <g transform="translate(314, 184)">
                <g className="seg-idle-float-c">
                    <rect
                        x="0"
                        y="0"
                        width="54"
                        height="22"
                        rx="6"
                        fill={SURFACE}
                        stroke={WHITE}
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                    />
                    <line x1="16" y1="0" x2="16" y2="22" stroke={GUIDE_SOFT} strokeWidth="0.75" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
                    <circle cx="8.5" cy="11" r="2.8" fill={WHITE} />
                    <rect x="23" y="8.8" width="22" height="4.4" rx="2.2" fill={WHITE} />
                </g>
            </g>

            {/* Floating Stylized Pencil (tilts & glides smoothly on hover) */}
            <g transform="translate(342, 266)">
                <g className="dd-pencil-glide">
                    <g transform="rotate(32)">
                        <rect
                            x="-6.5"
                            y="-36"
                            width="13"
                            height="54"
                            rx="3"
                            fill={WHITE}
                            stroke={SURFACE}
                            strokeWidth="1.25"
                            vectorEffect="non-scaling-stroke"
                        />
                        <line x1="-6.5" y1="-23" x2="6.5" y2="-23" stroke={SURFACE} strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
                        <path
                            d="M-6.5 18 L0 32 L6.5 18 Z"
                            fill={SURFACE}
                            stroke={WHITE}
                            strokeWidth="1.25"
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                        />
                        <circle cx="0" cy="24" r="1.4" fill={WHITE} />
                    </g>
                </g>
            </g>

            {/* Precision editorial accents */}
            <g stroke={SECONDARY} strokeWidth="1" strokeLinecap="round" vectorEffect="non-scaling-stroke">
                <path d="M52 140 H58 M55 137 V143" className="seg-idle-twinkle-a" />
                <path d="M222 52 H228 M225 49 V55" className="seg-idle-twinkle-b" />
            </g>
            <circle cx="298" cy="360" r="1.8" fill={WHITE} fillOpacity="0.6" className="seg-idle-twinkle-a" />
        </svg>
    </IllustrationFrame>
);

/* =====================================================================
   4. Developer Toolkit
   - Hover: Stacked flashcards fan out smoothly with spring feel
   - Hover: Magnifying glass glides along an arc, brightening each line
   - Hover: Four viewfinder corner brackets contract inward (focus lock)
   ===================================================================== */
export const ToolkitSVG = () => (
    <IllustrationFrame>
        <svg
            viewBox="0 0 420 420"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="w-full h-full max-w-[360px] max-h-[360px] select-none overflow-visible"
        >
            {/* Subtle backing disc */}
            <circle cx="210" cy="210" r="142" fill={GLASS} />

            {/* Viewfinder Frame Corner Brackets (contract on hover -> focus lock) */}
            <g
                className="tk-viewfinder"
                style={{ transformOrigin: "210px 210px" }}
                stroke={SECONDARY}
                strokeWidth="1.25"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
            >
                <path d="M50 86 V58 H78" />
                <path d="M370 86 V58 H342" />
                <path d="M50 334 V362 H78" />
                <path d="M370 334 V362 H342" />
            </g>

            {/* Stacked Flashcards behind browser window (fan out on hover) */}
            <g transform="translate(234, 72)">
                <g className="tk-flashcard-back" style={{ transformOrigin: "48px 62px" }}>
                    <g transform="rotate(-7 48 62)">
                        <rect
                            x="0"
                            y="0"
                            width="96"
                            height="122"
                            rx="12"
                            fill={SURFACE}
                            stroke={SECONDARY}
                            strokeWidth="1"
                            vectorEffect="non-scaling-stroke"
                        />
                        <rect x="14" y="18" width="44" height="4.5" rx="2.25" fill={SECONDARY} />
                        <rect x="14" y="29" width="32" height="3.5" rx="1.75" fill={GUIDE_SOFT} />
                    </g>
                </g>

                <g className="tk-flashcard-front" style={{ transformOrigin: "50px 62px" }}>
                    <g transform="rotate(6 50 62)">
                        <rect
                            x="4"
                            y="2"
                            width="96"
                            height="122"
                            rx="12"
                            fill={WHITE}
                            stroke={SURFACE}
                            strokeWidth="1.5"
                            vectorEffect="non-scaling-stroke"
                        />
                        <rect x="16" y="14" width="24" height="8" rx="4" fill={SURFACE} />
                        {/* Bold </> mark */}
                        <path
                            d="M39 46 L30 55 L39 64 M65 46 L74 55 L65 64 M56 41 L48 69"
                            stroke={SURFACE}
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                        />
                        <rect x="18" y="84" width="52" height="4.5" rx="2.25" fill="rgba(9,9,11,0.34)" />
                    </g>
                </g>
            </g>

            {/* Main Documentation Browser Window */}
            <g transform="translate(62, 138)">
                <rect
                    x="0"
                    y="0"
                    width="266"
                    height="182"
                    rx="14"
                    fill={SURFACE}
                    stroke={WHITE}
                    strokeWidth="1.25"
                    strokeOpacity="0.9"
                    vectorEffect="non-scaling-stroke"
                />
                {/* Glass header */}
                <path
                    d="M1 14 A13 13 0 0 1 14 1 H252 A13 13 0 0 1 265 14 V32 H1 Z"
                    fill={GLASS}
                />
                <line x1="0" y1="32" x2="266" y2="32" stroke={GUIDE_SOFT} strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
                <circle cx="16" cy="16" r="2.6" fill={WHITE} />
                <circle cx="27" cy="16" r="2.6" stroke={SECONDARY} strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <circle cx="38" cy="16" r="2.6" stroke={GUIDE_SOFT} strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <rect
                    x="154"
                    y="9"
                    width="96"
                    height="14"
                    rx="7"
                    fill={GLASS}
                    stroke={GUIDE_SOFT}
                    strokeWidth="0.75"
                    vectorEffect="non-scaling-stroke"
                />
                <rect x="166" y="14" width="42" height="3.8" rx="1.9" fill={SECONDARY} />

                {/* Left Docs Sidebar */}
                <line x1="76" y1="32" x2="76" y2="182" stroke={GUIDE} strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
                <rect x="14" y="48" width="46" height="5" rx="2.5" fill={WHITE} />
                <rect x="14" y="64" width="38" height="4" rx="2" fill={SECONDARY} />
                <rect x="14" y="78" width="42" height="4" rx="2" fill={SECONDARY} />
                <rect x="14" y="92" width="32" height="4" rx="2" fill={GUIDE_SOFT} />
                <rect x="14" y="106" width="44" height="4" rx="2" fill={GUIDE_SOFT} />
                <rect x="14" y="120" width="28" height="4" rx="2" fill={GUIDE_SOFT} />

                {/* Article title + synced scan lines */}
                <rect x="94" y="47" width="112" height="7" rx="3.5" fill={WHITE} />
                <rect x="94" y="62" width="146" height="4.2" rx="2.1" fill={SECONDARY} className="tk-scan-line-1" />
                <rect x="94" y="73" width="128" height="4.2" rx="2.1" fill={GUIDE_SOFT} className="tk-scan-line-2" />

                {/* Code snippet box */}
                <rect
                    x="94"
                    y="92"
                    width="150"
                    height="72"
                    rx="9"
                    fill="rgba(255,255,255,0.03)"
                    stroke={GUIDE_SOFT}
                    strokeWidth="0.75"
                    vectorEffect="non-scaling-stroke"
                />
                <rect x="106" y="106" width="40" height="4.5" rx="2.25" fill={WHITE} className="tk-scan-line-2" />
                <rect x="152" y="106" width="52" height="4.5" rx="2.25" fill={SECONDARY} className="tk-scan-line-2" />
                <rect x="118" y="121" width="90" height="4.5" rx="2.25" fill={WHITE} className="tk-scan-line-3" />
                <rect x="118" y="136" width="66" height="4.5" rx="2.25" fill={SECONDARY} className="tk-scan-line-4" />
                <rect x="106" y="150" width="26" height="4.5" rx="2.25" fill={WHITE} fillOpacity="0.8" />
                <rect x="136" y="148" width="2.4" height="8.5" rx="1.2" fill={WHITE} className="dd-caret" />
            </g>

            {/* Open Book Reference Badge (Top-Left) */}
            <g transform="translate(106, 98)">
                <g className="seg-idle-float-b">
                    <circle
                        cx="0"
                        cy="0"
                        r="22"
                        fill={SURFACE}
                        stroke={WHITE}
                        strokeWidth="1.25"
                        vectorEffect="non-scaling-stroke"
                    />
                    <path
                        d="M-11 -5.5 C-5.5 -7.5 -1 -5.5 0 -2.5 C1 -5.5 5.5 -7.5 11 -5.5 V7.5 C5.5 5.5 1 7.5 0 10.5 C-1 7.5 -5.5 5.5 -11 7.5 Z"
                        fill={WHITE}
                    />
                    <line x1="0" y1="-2.5" x2="0" y2="10.5" stroke={SURFACE} strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
                </g>
            </g>

            {/* Subtle dashed arc linking book to flashcards */}
            <path
                d="M130 92 Q184 56 232 88"
                stroke={GUIDE_SOFT}
                strokeWidth="0.75"
                strokeDasharray="3 5"
                vectorEffect="non-scaling-stroke"
            />
            <path
                d="M130 92 Q184 56 232 88"
                stroke={WHITE}
                strokeWidth="2.4"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="0.1 99.9"
                className="pm-arc-packet"
            />

            {/* Floating Magnifying Glass (scans along an arc over doc/code lines on hover) */}
            <g transform="translate(314, 290)">
                <g className="tk-lens-scan">
                    <g className="seg-idle-float-a">
                        <circle
                            cx="0"
                            cy="0"
                            r="26"
                            fill={SURFACE}
                            stroke={WHITE}
                            strokeWidth="1.25"
                            vectorEffect="non-scaling-stroke"
                        />
                        <circle cx="-2.5" cy="-2.5" r="9.5" fill={WHITE} />
                        <circle cx="-2.5" cy="-2.5" r="5.5" fill={SURFACE} />
                        <path
                            d="M4.8 4.8 L12.5 12.5"
                            stroke={WHITE}
                            strokeWidth="2.8"
                            strokeLinecap="round"
                            vectorEffect="non-scaling-stroke"
                        />
                    </g>
                </g>
            </g>

            {/* Precision editorial accents */}
            <g stroke={SECONDARY} strokeWidth="1" strokeLinecap="round" vectorEffect="non-scaling-stroke">
                <path d="M180 344 H186 M183 341 V347" className="seg-idle-twinkle-a" />
                <path d="M366 226 H372 M369 223 V229" className="seg-idle-twinkle-b" />
            </g>
            <circle cx="222" cy="352" r="1.8" fill={WHITE} fillOpacity="0.55" className="seg-idle-twinkle-b" />
        </svg>
    </IllustrationFrame>
);
