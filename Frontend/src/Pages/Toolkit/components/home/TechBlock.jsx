import { useRef, useState } from "react";
import { motion, useSpring } from "framer-motion";
import { useNavigate } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Code2 } from "lucide-react";
import { techIconsMap } from "../../data/techIcons";

export default function TechBlock({ tech, index, available, isSaved, onToggleSave, targetUrl }) {
  const navigate = useNavigate();
  const Icon = techIconsMap[tech.id] || Icons[tech.icon] || Code2;
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  // Spring physics for smooth tilt
  const rotateX = useSpring(0, { stiffness: 300, damping: 25 });
  const rotateY = useSpring(0, { stiffness: 300, damping: 25 });
  const scale = useSpring(1, { stiffness: 300, damping: 25 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);   // -1 to 1
    const dy = (e.clientY - cy) / (rect.height / 2);  // -1 to 1

    // Tilt: card bends toward the cursor
    rotateX.set(-dy * 14);   // tilt up when cursor is above
    rotateY.set(dx * 14);    // tilt right when cursor is to the right
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    scale.set(1.03);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rotateX.set(0);
    rotateY.set(0);
    scale.set(1);
  };

  return (
    <div
      ref={cardRef}
      style={{ perspective: "1000px" }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative z-10 hover:z-20 pt-1" // Added padding top to prevent cutting off on rotation
    >
      <motion.button
        onClick={() => navigate(targetUrl || `/app/toolkit/docs/${tech.id}`)}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.05, ease: "easeOut" }}
        style={{
          rotateX,
          rotateY,
          scale,
          transformStyle: "preserve-3d",
          willChange: "transform",
        }}
        className="group relative flex w-full flex-col text-left outline-none pb-[44px]"
      >
        {/* Background Base Card (Tinted) */}
        <div
          className="absolute left-0 right-0 top-6 bottom-0 rounded-[20px] transition-transform duration-300 group-hover:translate-y-2"
          style={{ backgroundColor: tech.color, opacity: 0.15 }}
        />
        
        {/* Background Base Card (Text Layer) */}
        <div className="absolute left-0 right-0 top-6 bottom-0 rounded-[20px] flex items-end justify-center pb-[16px] transition-transform duration-300 group-hover:translate-y-2">
          <span
            className="text-[11px] font-black uppercase tracking-[0.2em]"
            style={{ color: tech.color }}
          >
            {available ? "FULL DOCUMENTATION" : "COMING SOON"}
          </span>
        </div>

        {/* Top White Card */}
        <div
          className="relative w-full bg-white rounded-[20px] p-5 shadow-sm border border-gray-100 flex flex-col z-10 transition-transform duration-300 group-hover:-translate-y-1"
          style={{ transform: "translateZ(20px)" }} // enhances the 3D pop effect
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-3">
            <div className="flex items-center gap-2">
              <Icon size={18} style={{ color: tech.color }} />
              <span className="text-gray-800 font-extrabold text-[15px] tracking-tight">
                {tech.name.toLowerCase()}
              </span>
            </div>
            <div
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave?.(tech.id);
              }}
              className="p-1 rounded-md hover:bg-gray-50 transition-colors"
            >
              <Icons.Bookmark
                size={16}
                className={isSaved ? "fill-[#5a67f8] text-[#5a67f8]" : "text-gray-300 hover:text-gray-400"}
              />
            </div>
          </div>

          {/* Body */}
          <h3 className="text-gray-900 font-black text-[18px] leading-tight line-clamp-1">
            {tech.tagline || tech.name}
          </h3>
          <p className="text-gray-400 font-semibold text-[12px] mt-1.5 line-clamp-1">
            {tech.description || "Learn and master this technology."}
          </p>

          {/* Tags */}
          <div className="flex gap-2 mt-4 flex-wrap">
            <span className="border border-gray-200 text-[#5a67f8] font-bold text-[9px] px-2.5 py-1 rounded-md uppercase tracking-wider">
              {tech.category || "TECH"}
            </span>
            {tech.tags && tech.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="border border-gray-200 text-[#5a67f8] font-bold text-[9px] px-2.5 py-1 rounded-md uppercase tracking-wider"
              >
                {tag}
              </span>
            ))}
            {!available && (
              <span className="border border-gray-200 text-gray-400 font-bold text-[9px] px-2.5 py-1 rounded-md uppercase tracking-wider">
                PENDING
              </span>
            )}
          </div>
        </div>
      </motion.button>
    </div>
  );
}
