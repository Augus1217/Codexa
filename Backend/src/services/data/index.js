const { SourceFileRegistry } = require('./repository/sourceFileRegistry');
const { CandidateDetector } = require('./analysis/candidateDetector');
const { TechnologyDetector } = require('./analysis/technologyDetector');
const { DatabaseAnalyzer } = require('./database/databaseAnalyzer');
const { RelationshipResolver } = require('./resolution/relationshipResolver');

async function runDataAnalysis(installationId, owner, name, branch, filteredTree, dependencies, githubService) {
  const diagnostics = {
    filesDiscovered: filteredTree.length,
    candidateSchemaFiles: 0,
    schemaFilesRetrieved: 0,
    schemaFilesFailed: 0,
    ormsDetected: [],
    entitiesDetected: 0,
    relationshipsDetected: 0,
    indexesDetected: 0,
    partialEntities: 0,
    unresolvedReferences: 0
  };

  try {
    // 1. Universal Source File Registry
    const registry = new SourceFileRegistry(filteredTree, githubService, installationId, owner, name, branch);

    // 2. Candidate Artifact Detector
    const detector = new CandidateDetector(registry);
    const candidates = detector.detectCandidates();
    diagnostics.candidateSchemaFiles = candidates.length;

    // 3. Source File Retrieval
    await registry.retrieveContents(candidates);
    
    const retrieved = candidates.filter(c => c.retrievalStatus === 'retrieved');
    diagnostics.schemaFilesRetrieved = retrieved.length;
    diagnostics.schemaFilesFailed = candidates.length - retrieved.length;

    // 4. Technology Detection
    const techDetector = new TechnologyDetector(dependencies, retrieved);
    const technologies = techDetector.detectTechnologies();
    diagnostics.ormsDetected = technologies.map(t => t.orm || t.database);

    // 5. Schema / Entity Extraction
    const dbAnalyzer = new DatabaseAnalyzer(technologies);
    let entities = dbAnalyzer.extractEntities(retrieved);

    // 6. Relationship Resolution
    const resolver = new RelationshipResolver();
    const relationships = resolver.resolve(entities);

    // Update Diagnostics
    diagnostics.entitiesDetected = entities.length;
    diagnostics.collectionsDetected = entities.filter(e => e.kind !== 'subschema').length;
    diagnostics.subschemasDetected = entities.filter(e => e.kind === 'subschema').length;
    diagnostics.relationshipsDetected = relationships.length;
    diagnostics.indexesDetected = entities.reduce((sum, e) => sum + (Array.isArray(e.indexes) ? e.indexes.length : 0), 0);
    diagnostics.partialEntities = entities.filter(e => e.status === 'partial').length;
    diagnostics.unresolvedReferences = relationships.filter(r => !r.resolved).length;

    return {
      databases: technologies,
      entities,
      relationships,
      indexes: entities.flatMap(e => (e.indexes || []).map(idx => ({ entity: e.name, ...idx }))),
      diagnostics
    };
  } catch (error) {
    console.error("Data analysis pipeline failed:", error);
    return {
      databases: [],
      entities: [],
      relationships: [],
      indexes: [],
      diagnostics: { ...diagnostics, error: error.message }
    };
  }
}

module.exports = { runDataAnalysis };
