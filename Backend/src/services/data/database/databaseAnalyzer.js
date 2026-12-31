const { MongooseAdapter } = require('./adapters/mongooseAdapter');
const { PrismaAdapter } = require('./adapters/prismaAdapter');
const { SqlAdapter } = require('./adapters/sqlAdapter');
const { GenericAdapter } = require('./adapters/genericAdapter');

class DatabaseAnalyzer {
  constructor(technologies) {
    this.technologies = technologies;
    this.adapters = [];

    // Register adapters based on technologies detected (or just register all to be safe)
    this.adapters.push(new MongooseAdapter());
    this.adapters.push(new PrismaAdapter());
    this.adapters.push(new SqlAdapter());
    this.adapters.push(new GenericAdapter()); // Fallback
  }

  extractEntities(retrievedFiles) {
    const allEntities = new Map();

    for (const adapter of this.adapters) {
      const entities = adapter.extract(retrievedFiles, this.technologies);
      for (const entity of entities) {
        if (!allEntities.has(entity.id)) {
          allEntities.set(entity.id, entity);
        } else {
          // Schema reconciliation: prefer registered collection/table over subschema, merge metadata
          const existing = allEntities.get(entity.id);
          if (existing.kind === 'subschema' && entity.kind !== 'subschema') {
            existing.kind = entity.kind;
            existing.name = entity.name;
          }
          if (!existing.collectionName && entity.collectionName) {
            existing.collectionName = entity.collectionName;
          }
          if (Array.isArray(entity.aliases)) {
            const aliasSet = new Set([...(existing.aliases || []), ...entity.aliases]);
            existing.aliases = Array.from(aliasSet);
          }
          if (Array.isArray(entity.indexes)) {
            existing.indexes = [...(existing.indexes || []), ...entity.indexes];
          }
          for (const field of entity.fields || []) {
            if (!existing.fields.some((f) => f.name === field.name)) {
              existing.fields.push(field);
            }
          }
          if ((entity.confidence || 0) > (existing.confidence || 0)) {
            existing.confidence = entity.confidence;
          }
        }
      }
    }

    return Array.from(allEntities.values());
  }
}

module.exports = { DatabaseAnalyzer };
