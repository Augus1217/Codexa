import React from "react";
import { AlertTriangle, Lightbulb, CheckCircle2, XCircle, Info } from "lucide-react";

export default function AlertBlock({ type = "info", title, children }) {
    const config = {
        warning: {
            icon: AlertTriangle,
            borderColor: "border-amber-500/35",
            bgColor: "bg-amber-500/[0.08]",
            textColor: "text-amber-200",
            iconColor: "text-amber-400",
            defaultTitle: "Important / Security Consideration",
        },
        tip: {
            icon: Lightbulb,
            borderColor: "border-purple-500/35",
            bgColor: "bg-purple-500/[0.08]",
            textColor: "text-purple-200",
            iconColor: "text-purple-400",
            defaultTitle: "Performance & Architecture Tip",
        },
        success: {
            icon: CheckCircle2,
            borderColor: "border-emerald-500/35",
            bgColor: "bg-emerald-500/[0.08]",
            textColor: "text-emerald-200",
            iconColor: "text-emerald-400",
            defaultTitle: "Recommended Best Practice",
        },
        error: {
            icon: XCircle,
            borderColor: "border-rose-500/35",
            bgColor: "bg-rose-500/[0.08]",
            textColor: "text-rose-200",
            iconColor: "text-rose-400",
            defaultTitle: "Common Pitfall / Anti-Pattern",
        },
        info: {
            icon: Info,
            borderColor: "border-blue-500/35",
            bgColor: "bg-blue-500/[0.08]",
            textColor: "text-blue-200",
            iconColor: "text-blue-400",
            defaultTitle: "Engineering Note",
        },
    };

    const current = config[type] || config.info;
    const Icon = current.icon;

    return (
        <div className={`my-3 p-3.5 sm:p-4 rounded-2xl border ${current.borderColor} ${current.bgColor} backdrop-blur-md shadow-lg transition-all`}>
            <div className="flex items-start gap-2.5">
                <div className={`p-1 rounded-lg ${current.iconColor} flex-shrink-0 mt-0.5`}>
                    <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                    <h4 className={`text-xs sm:text-[13px] font-bold tracking-wide ${current.textColor}`}>
                        {title || current.defaultTitle}
                    </h4>
                    <div className="text-xs sm:text-[13.5px] leading-relaxed text-zinc-300">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
