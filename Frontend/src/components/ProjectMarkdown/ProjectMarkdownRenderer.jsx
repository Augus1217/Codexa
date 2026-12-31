import { WritingBenchContent } from '../WritingBench';

const ProjectMarkdownRenderer = ({ content, className = '' }) => {
    if (!content) {
        return <p className="text-zinc-500 italic text-sm">No description provided.</p>;
    }

    return (
        <WritingBenchContent
            value={content}
            fallbackMode="markdown"
            className={className}
        />
    );
};

export default ProjectMarkdownRenderer;
