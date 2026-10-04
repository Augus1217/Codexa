class SourceFileRegistry {
  constructor(filteredTree, githubService, installationId, owner, name, branch) {
    this.filteredTree = filteredTree;
    this.githubService = githubService;
    this.installationId = installationId;
    this.owner = owner;
    this.name = name;
    this.branch = branch;
    this.files = new Map();
    
    // Initialize registry
    for (const file of filteredTree) {
      if (file.type === 'file') {
        this.files.set(file.path, {
          path: file.path,
          size: file.size,
          extension: file.path.substring(file.path.lastIndexOf('.')).toLowerCase(),
          language: file.language,
          category: file.category,
          semanticRole: file.semanticRole,
          retrievalStatus: 'discovered',
          content: null,
          reason: null
        });
      }
    }
  }

  getFiles() {
    return Array.from(this.files.values());
  }

  async retrieveContents(candidates) {
    const BATCH_SIZE = 10;
    for (let i = 0; i < candidates.length; i += BATCH_SIZE) {
      const batch = candidates.slice(i, i + BATCH_SIZE);
      await Promise.all(batch.map(async (candidate) => {
        try {
          const content = await this.githubService.getFileContent(
            this.installationId, 
            this.owner, 
            this.name, 
            candidate.path, 
            this.branch
          );
          
          if (!content) {
            candidate.retrievalStatus = 'retrieval_failed';
            candidate.reason = 'Empty or inaccessible content';
          } else if (typeof content !== 'string') {
            candidate.retrievalStatus = 'unsupported';
            candidate.reason = 'Binary or unsupported encoding';
          } else {
            candidate.retrievalStatus = 'retrieved';
            candidate.content = content;
          }
        } catch (err) {
          candidate.retrievalStatus = 'retrieval_failed';
          candidate.reason = err.message || 'GitHub API error';
        }
      }));
    }
  }
}

module.exports = { SourceFileRegistry };
