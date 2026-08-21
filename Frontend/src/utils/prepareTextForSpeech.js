/**
 * prepareTextForSpeech.js
 * 
 * Sanitizes markdown and overly technical strings to a readable format
 * for Text-to-Speech engines.
 */

export const prepareTextForSpeech = (text) => {
    if (!text) return "";

    let cleaned = text;

    // 1. Handle Code Blocks (```)
    // If the block is very long, replace it with a brief statement.
    cleaned = cleaned.replace(/```([\s\S]*?)```/g, (match, code) => {
        if (code.length > 150) {
            return " [Code block omitted from speech] ";
        }
        // If it's short, strip the language identifier on the first line
        let codeLines = code.trim().split("\n");
        if (codeLines.length > 0 && !codeLines[0].includes(" ")) {
            codeLines.shift();
        }
        return codeLines.join(" ");
    });

    // 2. Handle Inline Code (`code`)
    cleaned = cleaned.replace(/`([^`]+)`/g, "$1");

    // 3. Remove Markdown Headings (#)
    cleaned = cleaned.replace(/^#+\s+(.*)$/gm, "$1.");

    // 4. Remove Bold (**) and Italic (* or _)
    cleaned = cleaned.replace(/\*\*(.*?)\*\*/g, "$1");
    cleaned = cleaned.replace(/__(.*?)__/g, "$1");
    cleaned = cleaned.replace(/\*(.*?)\*/g, "$1");
    cleaned = cleaned.replace(/_(.*?)_/g, "$1");

    // 5. Handle Markdown Links [text](url) -> just the text
    cleaned = cleaned.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

    // 6. Handle Bare URLs
    // Convert common URLs to something more pronounceable if desired, or just leave them.
    // E.g., strip 'https://www.'
    cleaned = cleaned.replace(/https?:\/\/(www\.)?([^\s]+)/g, "$2");

    // 7. Handle Lists
    // Unordered lists (- or *)
    cleaned = cleaned.replace(/^[\s]*[-*]\s+(.*)$/gm, "$1.");
    
    // Ordered lists (1. 2. 3.)
    // (They usually read fine as "one dot something", but we can make sure there's a pause)
    
    // 8. Handle excessive whitespace and newlines
    cleaned = cleaned.replace(/\n{2,}/g, ". ");
    cleaned = cleaned.replace(/\n/g, ". ");
    cleaned = cleaned.replace(/\s{2,}/g, " ");
    
    // 9. Fix multiple consecutive dots
    cleaned = cleaned.replace(/\.{2,}/g, ".");

    return cleaned.trim();
};
