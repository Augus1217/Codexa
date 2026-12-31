class TechnologyDetector {
  constructor(dependencies, retrievedFiles) {
    this.dependencies = dependencies || [];
    this.retrievedFiles = retrievedFiles || [];
  }

  detectTechnologies() {
    // priority: higher-level ORM wins over low-level driver for the same DB engine
    const techMap = {
      'mongoose': { name: 'MongoDB', type: 'MongoDB', orm: 'Mongoose', priority: 3 },
      'mongodb': { name: 'MongoDB', type: 'MongoDB', orm: 'Native Driver', priority: 1 },
      'prisma': { name: 'SQL Database', type: 'SQL', orm: 'Prisma', priority: 4 },
      '@prisma/client': { name: 'SQL Database', type: 'SQL', orm: 'Prisma', priority: 4 },
      'drizzle-orm': { name: 'SQL Database', type: 'SQL', orm: 'Drizzle', priority: 3 },
      'typeorm': { name: 'SQL Database', type: 'SQL', orm: 'TypeORM', priority: 3 },
      'sequelize': { name: 'SQL Database', type: 'SQL', orm: 'Sequelize', priority: 3 },
      'sqlalchemy': { name: 'SQL Database', type: 'SQL', orm: 'SQLAlchemy', priority: 3 },
      'django': { name: 'SQL Database', type: 'SQL', orm: 'Django ORM', priority: 3 },
      'knex': { name: 'SQL Database', type: 'SQL', orm: 'Knex', priority: 2 },
      'pg': { name: 'PostgreSQL', type: 'PostgreSQL', orm: 'pg', priority: 1 },
      'mysql2': { name: 'MySQL', type: 'MySQL', orm: 'mysql2', priority: 1 },
      'better-sqlite3': { name: 'SQLite', type: 'SQLite', orm: 'better-sqlite3', priority: 2 },
      'sqlite3': { name: 'SQLite', type: 'SQLite', orm: 'sqlite3', priority: 1 },
      'ioredis': { name: 'Redis', type: 'Redis', orm: 'ioredis', priority: 2 },
      'redis': { name: 'Redis', type: 'Redis', orm: 'redis', priority: 1 },
    };

    const byType = new Map();

    const register = (info, evidenceItem) => {
      const existing = byType.get(info.type);
      if (!existing) {
        byType.set(info.type, {
          id: `db-${info.type.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
          name: info.name,
          type: info.type,
          orm: info.orm,
          evidence: [evidenceItem],
          confidence: 0.9,
          _priority: info.priority,
        });
        return;
      }
      if (!existing.evidence.includes(evidenceItem)) {
        existing.evidence.push(evidenceItem);
      }
      if (info.priority > existing._priority) {
        existing.orm = info.orm;
        existing.name = info.name;
        existing._priority = info.priority;
      }
    };

    // 1. Detect from dependencies
    for (const dep of this.dependencies) {
      const depName = (dep.name || '').toLowerCase();
      const info = techMap[depName];
      if (info) {
        register(info, `Dependency: ${dep.name}${dep.version ? `@${dep.version}` : ''}`);
      }
    }

    // 2. Detect from source file evidence
    if (this.retrievedFiles.some((f) => f.extension === '.prisma')) {
      register({ name: 'SQL Database', type: 'SQL', orm: 'Prisma', priority: 4 }, 'File: *.prisma');
    }
    if (this.retrievedFiles.some((f) => f.extension === '.sql')) {
      register({ name: 'SQL Database', type: 'SQL', orm: 'Raw SQL', priority: 0 }, 'File: *.sql');
    }

    return Array.from(byType.values()).map(({ _priority, ...db }) => db);
  }
}

module.exports = { TechnologyDetector };
