/**
 * Parses raw .env file content into structured key-value pairs.
 * Supports:
 * - Empty values (KEY=)
 * - Values containing `=` (KEY=value=123)
 * - Single/Double quotes (KEY="value")
 * - Comments (# comment)
 * - Blank lines
 * 
 * @param {string} content - The raw pasted .env content
 * @returns {{ variables: { key: string, value: string }[], errors: { line: number, message: string }[] }}
 */
export const parseEnvContent = (content) => {
    const lines = content.split(/\r?\n/);
    const variables = [];
    const errors = [];
    
    // To handle multiline values (if they start with a quote and end with a quote on different lines)
    let isMultiline = false;
    let multilineKey = '';
    let multilineValue = '';
    let quoteChar = '';

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];

        if (isMultiline) {
            multilineValue += '\n' + line;
            if (line.endsWith(quoteChar) && !line.endsWith(`\\${quoteChar}`)) {
                isMultiline = false;
                // Remove trailing quote
                multilineValue = multilineValue.slice(0, -1);
                variables.push({ key: multilineKey, value: multilineValue });
            }
            continue;
        }

        // Trim leading whitespace but NOT trailing (trailing might be part of unquoted value, though usually trimmed)
        const trimmedLine = line.trimStart();

        // Ignore empty lines and full-line comments
        if (!trimmedLine || trimmedLine.startsWith('#')) {
            continue;
        }

        // Match key=value
        // Key: alphanumeric, underscores, dots, dashes (basic regex)
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?$/);

        if (!match) {
            errors.push({ line: i + 1, message: 'Invalid format' });
            continue;
        }

        const key = match[1];
        let val = match[2] || '';

        // Check if value starts with a quote
        if (val.startsWith('"') || val.startsWith("'")) {
            quoteChar = val[0];
            // If it ends with the same quote (and is not just a single quote char)
            if (val.endsWith(quoteChar) && val.length > 1 && !val.endsWith(`\\${quoteChar}`)) {
                val = val.slice(1, -1); // Remove quotes
                variables.push({ key, value: val });
            } else {
                // Starts multiline
                isMultiline = true;
                multilineKey = key;
                multilineValue = val.slice(1);
            }
        } else {
            // Unquoted value: optionally strip inline comments if separated by space?
            // Standard dotenv usually just takes the whole string or strips after space #
            const commentIndex = val.indexOf(' #');
            if (commentIndex !== -1) {
                val = val.substring(0, commentIndex);
            }
            variables.push({ key, value: val.trimEnd() });
        }
    }

    if (isMultiline) {
        errors.push({ line: lines.length, message: 'Unclosed quote' });
        // Optionally recover what we have
        variables.push({ key: multilineKey, value: multilineValue });
    }

    return { variables, errors };
};

/**
 * Heuristic to detect if a pasted string is likely a bulk .env input
 * @param {string} content 
 * @returns {boolean}
 */
export const isBulkEnvInput = (content) => {
    // If it has multiple lines and at least two lines look like KEY=VALUE assignments
    const lines = content.split(/\r?\n/);
    if (lines.length < 2) {
        // If it's a single line, but it has multiple newlines encoded? 
        // We already split by \n. So if it's 1 line, it's not bulk.
        return false;
    }

    let assignmentCount = 0;
    for (const line of lines) {
        if (/^\s*([\w.-]+)\s*=\s*(.*)?$/.test(line)) {
            assignmentCount++;
        }
        if (assignmentCount >= 2) return true;
    }

    return false;
};
