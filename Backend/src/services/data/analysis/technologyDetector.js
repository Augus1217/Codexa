class TechnologyDetector {
  constructor(dependencies, retrievedFiles) {
    this.dependencies = dependencies || [];
    this.retrievedFiles = retrievedFiles || [];
  }

  detectTechnologies() {
    const techMap = {
      'mongoose': { type: 'MongoDB', orm: 'Mongoose' },
      'mongodb': { type: 'MongoDB', orm: 'Native Driver' },
      'pg': { type: 'PostgreSQL', orm: 'pg' },
      'mysql2': { type: 'MySQL', orm: 'mysql2' },
      'sequelize': { type: 'SQL', orm: 'Sequelize' },
      'typeorm': { type: 'SQL', orm: 'TypeORM' },
      '@prisma/client': { type: 'SQL', orm: 'Prisma' },
      'prisma': { type: 'SQL', orm: 'Prisma' },
      'drizzle-orm': { type: 'SQL', orm: 'Drizzle' },
      'knex': { type: 'SQL', orm: 'Knex' },
      'better-sqlite3': { type: 'SQLite', orm: 'better-sqlite3' },
      'sqlite3': { type: 'SQLite', orm: 'sqlite3' },
      'redis': { type: 'Redis', orm: 'redis' },
      'ioredis': { type: 'Redis', orm: 'ioredis' },
      'sqlalchemy': { type: 'SQL', orm: 'SQLAlchemy' },
      'django': { type: 'SQL', orm: 'Django ORM' }
    };

    const databases = [];
    const seen = new Set();

    // 1. Detect from dependencies
    for (const dep of this.dependencies) {
      const info = techMap[dep.name.toLowerCase()];
      if (info) {
        const key = `${info.type}-${info.orm}`;
        if (!seen.has(key)) {
          seen.add(key);
          databases.push({
            id: `db-${info.type.toLowerCase()}-${info.orm.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
            type: info.type,
            orm: info.orm,
            evidence: [`Dependency: ${dep.name}`]
          });
        }
      }
    }

    // 2. Detect from source evidence (e.g. Prisma file exists, SQL files exist)
    const hasPrismaFile = this.retrievedFiles.some(f => f.extension === '.prisma');
    if (hasPrismaFile) {
      const key = `SQL-Prisma`;
      if (!seen.has(key)) {
        seen.add(key);
        databases.push({
          id: `db-sql-prisma`,
          type: 'SQL',
          orm: 'Prisma',
          evidence: [`File: *.prisma`]
        });
      }
    }

    const hasSqlFile = this.retrievedFiles.some(f => f.extension === '.sql');
    if (hasSqlFile) {
      const key = `SQL-Raw`;
      if (!seen.has(key)) {
        seen.add(key);
        databases.push({
          id: `db-sql-raw`,
          type: 'SQL',
          orm: 'Raw SQL',
          evidence: [`File: *.sql`]
        });
      }
    }

    return databases;
  }
}

module.exports = { TechnologyDetector };
