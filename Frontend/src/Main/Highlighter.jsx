import { PointerHighlight } from "@/components/ui/pointer-highlight";
import { MoveDown } from "lucide-react";

export default function Highlighter() {
    return (

        <div className="rounded-md">
            <div
                className=" w-full rounded-lg bg-linear-45 from-[#3291FF] to-[#3291FF]" />
            <div
                className="text-4xl md:text-5xl text-white font-bold text-accent-content leading-tight font-generalbold flex flex-col gap-1">
                Built by Developer,{" "}
                <PointerHighlight
                    rectangleClassName="bg-[#0070F3]/20  border-[#3291FF] text-white leading-loose"
                    pointerClassName="text-[#0070F3] h-3 w-3"
                    containerClassName="inline-block ml-1">
                    <span className="relative z-10">‎ ‎ For Developers‎ ‎ ‎ </span>
                </PointerHighlight>

            </div>


        </div>
    );
}
