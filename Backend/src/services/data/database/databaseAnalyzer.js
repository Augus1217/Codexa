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
        // Simple merge strategy (first one wins, or we can merge fields if they have the same stable ID)
        if (!allEntities.has(entity.id)) {
          allEntities.set(entity.id, entity);
        } else {
          // Merge fields (schema reconciliation)
          const existing = allEntities.get(entity.id);
          for (const field of entity.fields) {
            if (!existing.fields.some(f => f.name === field.name)) {
              existing.fields.push(field);
            }
          }
        }
      }
    }

    return Array.from(allEntities.values());
  }
}

module.exports = { DatabaseAnalyzer };
