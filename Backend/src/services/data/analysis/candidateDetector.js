const UI_EXTENSIONS = new Set(['.jsx', '.tsx', '.vue', '.svelte', '.css', '.scss', '.sass', '.less', '.html', '.htm']);
const SOURCE_EXTENSIONS = new Set(['.js', '.ts', '.mjs', '.cjs', '.py', '.go', '.java', '.rb', '.php', '.cs', '.rs']);
const EXCLUDED_PATH_PATTERNS = [
  /\/(__tests__|tests?|specs?|fixtures?|mocks?|stories|storybook)\//i,
  /\.(test|spec|mock|stories)\.[^/]+$/i,
  /\/(components|pages|views|hooks|styles)\//i,
  /(tableeditor|tableconstants|technicaltable|dataarchitecture|databaselist)/i,
  /\/(services\/data|adapters|analyzers)\//i,
];
const MODEL_FILE_KEYWORD_RE = /(?:^|[-_.])(schema|model|models|entity|entities|migration|migrations|db|database|collection|repository|prisma|drizzle)(?:[-_.]|$)/i;
const MODEL_DIR_RE = /\/(models|model|schemas|schema|entities|entity|migrations|prisma|drizzle|db|database|sequelize|typeorm)\//i;

class CandidateDetector {
  constructor(registry) {
    this.registry = registry;
  }

  detectCandidates() {
    const candidates = [];
    const files = this.registry.getFiles();

    for (const file of files) {
      if (this.isCandidate(file)) {
        candidates.push(file);
      }
    }
    return candidates;
  }

  isCandidate(file) {
    const lowerPath = `/${file.path.toLowerCase().replace(/^\/+/, '')}`;
    const fileName = lowerPath.split('/').pop() || '';
    const baseName = fileName.includes('.') ? fileName.slice(0, fileName.lastIndexOf('.')) : fileName;
    const ext = file.extension;

    // Explicit database / ORM schema files
    if (ext === '.prisma' || ext === '.sql') return true;

    // Exclude UI components, tests, mocks, and editor/table utilities
    if (UI_EXTENSIONS.has(ext)) return false;
    if (EXCLUDED_PATH_PATTERNS.some((re) => re.test(lowerPath))) return false;

    // Must be a source/config file
    if (file.category !== 'source' && file.category !== 'config') return false;
    if (ext && !SOURCE_EXTENSIONS.has(ext)) return false;

    // Semantic roles from architecture classifier
    if (file.semanticRole === 'MODEL' || file.semanticRole === 'DATABASE') return true;

    // Directory hints (highest precision)
    if (MODEL_DIR_RE.test(lowerPath)) return true;

    // Word-boundary filename hints (avoids false positives like "feedback" or "sandbox")
    if (MODEL_FILE_KEYWORD_RE.test(baseName)) return true;

    return false;
  }
}

module.exports = { CandidateDetector };
