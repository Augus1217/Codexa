import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { Sparkles } from "lucide-react";
import { technologies, categories } from "../data/technologies";
import { getContentForTech } from "../data/content";
import { getFlashcardsForTech } from "../data/flashcards";
import TechBlock from "../components/home/TechBlock";
import SearchPalette from "../components/docs/SearchPalette";
import BlogsSection from "../blogs/BlogsSection";

export default function Home({ initialTab = "docs" }) {
  const navigate = useNavigate();
  const { categoryId, postId } = useParams();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => {
    if (initialTab === "blogs" || categoryId || postId || searchParams.get("tab") === "blogs") {
      return "blogs";
    }
    return searchParams.get("tab") === "flashcards" ? "flashcards" : "docs";
  });

  useEffect(() => {
    if (initialTab === "blogs" || categoryId || postId || searchParams.get("tab") === "blogs") {
      setActiveTab("blogs");
    } else if (searchParams.get("tab") === "flashcards") {
      setActiveTab("flashcards");
    } else {
      setActiveTab("docs");
    }
  }, [initialTab, categoryId, postId, searchParams]);

  const [searchOpen, setSearchOpen] = useState(false);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  // --- Docs Bookmarks ---
  const [savedDocs, setSavedDocs] = useState(() => {
    try {
      const saved = localStorage.getItem("codesarthi_toolkit_docs_bookmarks");
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const handleToggleDocSave = (id) => {
    setSavedDocs(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      localStorage.setItem("codesarthi_toolkit_docs_bookmarks", JSON.stringify(next));
      return next;
    });
  };

  // --- Blogs Bookmarks ---
  const [savedBlogs, setSavedBlogs] = useState(() => {
    try {
      const saved = localStorage.getItem("codesarthi_toolkit_blog_bookmarks");
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const handleToggleBlogSave = (id) => {
    setSavedBlogs(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      localStorage.setItem("codesarthi_toolkit_blog_bookmarks", JSON.stringify(next));
      return next;
    });
  };

  // --- Flashcards Bookmarks ---
  const [savedFlashcards, setSavedFlashcards] = useState(() => {
    try {
      const saved = localStorage.getItem("codesarthi_toolkit_flashcard_bookmarks");
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const handleToggleFlashcardSave = (id) => {
    setSavedFlashcards(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      localStorage.setItem("codesarthi_toolkit_flashcard_bookmarks", JSON.stringify(next));
      return next;
    });
  };

  const totalCount = technologies.length;
  const savedCount = activeTab === "blogs" ? savedBlogs.length : (activeTab === "flashcards" ? savedFlashcards.length : savedDocs.length);

  return (
    <div className="pt-0 bg-theme-bg-primary min-h-screen">
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <main className="mx-auto px-6 pb-24 pt-4 bg-theme-bg-primary">

        {activeTab === "blogs" ? (
          <BlogsSection
            initialCategoryId={categoryId || searchParams.get("cat")}
            initialPostId={postId || searchParams.get("post")}
            showSavedOnly={showSavedOnly}
            savedBlogs={savedBlogs}
            onToggleBlogSave={handleToggleBlogSave}
          />
        ) : (
          <>
            {/* ── Hero ─────────────────────────────────────────────────────────────── */}
            <section className=" flex flex-col md:flex-row md:items-end justify-between pt-16 pb-12 md:pt-24 md:pb-16 gap-6">
              <div className="flex flex-col items-start">
                <motion.span
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-600/0 px-3.5 py-1.5 text-xs font-medium text-theme-text-primary"
                >
                  <Sparkles size={13} />
                  {totalCount} technologies · 5 broad categories
                </motion.span>

                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.05 }}
                  className="max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight text-theme-text-primary md:text-6xl"
                >
                  The syntax you already know,{" "}
                  <span className="text-theme-text-primary/40">the moment you need it.</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="mt-4 max-w-xl text-base text-theme-text-primary/50 md:text-lg"
                >
                  Instant, production-ready developer docs and guides for web dev, languages, mobile apps, databases, and core dev tools.
                </motion.p>
              </div>

              {/* Right: Saved Filter & Search Button */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex items-center justify-end shrink-0 gap-2.5 mb-2"
              >
                <button
                  onClick={() => setShowSavedOnly(!showSavedOnly)}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-semibold transition-all duration-200 shadow-sm border cursor-pointer ${
                    showSavedOnly
                      ? "bg-amber-400 text-black border-amber-400 font-bold scale-[1.02]"
                      : "bg-white/[0.04] text-theme-text-primary/70 border-theme-border-primary/10 hover:border-white/25 hover:bg-white/[0.08] hover:text-theme-text-primary"
                  }`}
                >
                  <Icons.Bookmark size={15} className={showSavedOnly ? "fill-black text-black" : "text-amber-400"} />
                  <span className="hidden sm:inline">Saved</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${showSavedOnly ? "bg-theme-bg-primary/20 text-black font-extrabold" : "bg-white/10 text-theme-text-primary/70"}`}>
                    {savedCount}
                  </span>
                </button>

                <button
                  onClick={() => setSearchOpen(true)}
                  className="flex items-center gap-2 rounded-xl border border-theme-border-primary/10 bg-white/[0.04] px-3 py-1.5 text-xs sm:text-sm text-theme-text-primary/60 transition-all hover:border-white/25 hover:bg-white/[0.08] hover:text-theme-text-primary shadow-sm cursor-pointer"
                >
                  <span className="hidden md:inline">Search docs & blogs…</span>
                  <span className="md:hidden">Search</span>
                  <span className="flex items-center gap-0.5 rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-theme-text-primary/60">
                    <Icons.Command size={10} /> K
                  </span>
                </button>
              </motion.div>
            </section>

            {/* ── Content Grid ────────────────────────────────────────── */}
            {showSavedOnly ? (
              <div className="flex flex-col gap-8">
                <div className="flex items-center justify-between border-b border-theme-border-primary/10 pb-4">
                  <h2 className="text-lg font-semibold text-theme-text-primary">
                    Saved {activeTab === "flashcards" ? "Flashcards" : "Documentation"}
                  </h2>
                </div>
                {(activeTab === "flashcards" ? savedFlashcards.length : savedDocs.length) === 0 ? (
                  <div className="py-16 text-center text-sm text-theme-text-primary/40 bg-white/[0.02] rounded-2xl border border-white/[0.05]">
                    You haven't saved any {activeTab === "flashcards" ? "flashcards" : "docs"} yet. Click the bookmark icon on any stack to save it!
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {technologies
                      .filter((t) => activeTab === "flashcards" ? savedFlashcards.includes(t.id) : savedDocs.includes(t.id))
                      .filter((t) => activeTab === "flashcards" ? getFlashcardsForTech(t.id).length > 0 : true)
                      .map((tech, i) => (
                        <TechBlock
                          key={tech.id}
                          tech={tech}
                          index={i}
                          available={Boolean(getContentForTech(tech.id))}
                          isSaved={true}
                          onToggleSave={activeTab === "flashcards" ? handleToggleFlashcardSave : handleToggleDocSave}
                          targetUrl={activeTab === "flashcards" ? `/app/toolkit/docs/${tech.id}/flashcard` : undefined}
                        />
                      ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-16">
                {categories.map((cat, catIdx) => {
                  let catTechs = technologies.filter((t) => t.category === cat.id);
                  if (activeTab === "flashcards") {
                    catTechs = catTechs.filter(t => getFlashcardsForTech(t.id).length > 0);
                  }
                  if (catTechs.length === 0) return null;

                  const CatIcon = Icons[cat.icon] ?? Icons.Code;

                  return (
                    <motion.section
                      key={cat.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.12 + catIdx * 0.07 }}
                    >
                      {/* Category header */}
                      <div className="mb-5 flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-theme-border-primary/10 bg-white/[0.04]">
                          <CatIcon size={13} className="text-theme-text-primary/50" />
                        </span>
                        <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-theme-text-primary/35">
                          {cat.label}
                        </h2>
                        <div className="h-px flex-1 bg-white/[0.06]" />
                        <span className="text-[11px] text-theme-text-primary/20">
                          {catTechs.length}
                        </span>
                      </div>

                      {/* Tech grid */}
                      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                        {catTechs.map((tech, i) => (
                          <TechBlock
                            key={tech.id}
                            tech={tech}
                            index={i}
                            available={Boolean(getContentForTech(tech.id))}
                            isSaved={activeTab === "flashcards" ? savedFlashcards.includes(tech.id) : savedDocs.includes(tech.id)}
                            onToggleSave={activeTab === "flashcards" ? handleToggleFlashcardSave : handleToggleDocSave}
                            targetUrl={activeTab === "flashcards" ? `/app/toolkit/docs/${tech.id}/flashcard` : undefined}
                          />
                        ))}
                      </div>
                    </motion.section>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
