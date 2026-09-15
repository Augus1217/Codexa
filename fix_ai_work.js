const fs = require('fs');
const file = '/Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/aiWork.js';
let content = fs.readFileSync(file, 'utf8');

const regex = /model:\s*"gemini-3\.6-flash",\s*messages:/g;
let count = 0;
content = content.replace(regex, (match) => {
    count++;
    return 'model: "gemini-3.6-flash",\n      response_format: { type: "json_object" },\n      messages:';
});

// also handle indentation
const regex2 = /model:\s*"gemini-3\.6-flash",\s*messages:/g;

console.log(`Replaced ${count} occurrences.`);
fs.writeFileSync(file, content);
