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
    const lowerPath = file.path.toLowerCase();
    const fileName = lowerPath.split('/').pop();
    const ext = file.extension;

    // Explicit database / ORM extensions
    if (['.prisma', '.sql'].includes(ext)) return true;

    // Must be a source file or config file that looks like schema
    if (file.category !== 'source' && file.category !== 'config') return false;

    // Semantic roles
    if (file.semanticRole === 'MODEL' || file.semanticRole === 'DATABASE') return true;

    // Name-based hints
    const keywords = ['schema', 'model', 'entity', 'migration', 'db', 'database', 'collection', 'table'];
    for (const kw of keywords) {
      if (fileName.includes(kw)) return true;
    }

    // Directory hints
    const dirKeywords = ['/models/', '/schemas/', '/entities/', '/migrations/', '/prisma/', '/drizzle/', '/db/', '/database/'];
    for (const kw of dirKeywords) {
      if (lowerPath.includes(kw)) return true;
    }

    return false;
  }
}

module.exports = { CandidateDetector };
