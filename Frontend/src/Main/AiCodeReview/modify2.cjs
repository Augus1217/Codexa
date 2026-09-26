const fs = require('fs');
const file = '/Users/vineetchandel/Developer/CodeSarthi-main/Frontend/src/Main/AiCodeReview/AiCodeReviewSection.jsx';
const content = fs.readFileSync(file, 'utf8');

const updatedContent = content.replace(
  /className="absolute right-\[-10%\] md:right-\[-5%\] top-1\/2 -translate-y-1\/2 w-full md:w-\[75%\] h-auto max-h-\[150%\] object-cover object-left-top opacity-90"/g,
  'className="absolute inset-0 w-full h-full object-cover object-center opacity-80"'
);

fs.writeFileSync(file, updatedContent);
console.log('done');
