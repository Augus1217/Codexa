const PRISMA_SCALARS = new Set([
  'String', 'Int', 'Float', 'Boolean', 'DateTime', 'Json', 'Bytes', 'BigInt', 'Decimal', 'Unsupported',
]);

function extractBlocks(content, keyword) {
  const blocks = [];
  const regex = new RegExp(`\\b${keyword}\\s+(\\w+)\\s*\\{`, 'g');
  let match;
  while ((match = regex.exec(content)) !== null) {
    const start = match.index + match[0].length;
    let depth = 1;
    let i = start;
    while (i < content.length && depth > 0) {
      if (content[i] === '/' && content[i + 1] === '/') {
        while (i < content.length && content[i] !== '\n') i++;
        continue;
      }
      if (content[i] === '/' && content[i + 1] === '*') {
        i += 2;
        while (i < content.length && !(content[i] === '*' && content[i + 1] === '/')) i++;
        i += 2;
        continue;
      }
      if (content[i] === '{') depth++;
      else if (content[i] === '}') depth--;
      i++;
    }
    if (depth === 0) {
      blocks.push({ name: match[1], body: content.slice(start, i - 1) });
    }
  }
  return blocks;
}

class PrismaAdapter {
  extract(retrievedFiles, technologies) {
    const models = [];
    const prismaFiles = retrievedFiles.filter((f) => f.extension === '.prisma');

    for (const file of prismaFiles) {
      const content = file.content || '';
      const enumNames = new Set(extractBlocks(content, 'enum').map((e) => e.name));
      const modelBlocks = extractBlocks(content, 'model');
      const modelNames = new Set(modelBlocks.map((m) => m.name));
      const dbType = technologies.find((d) => d.type === 'SQL' || d.orm === 'Prisma') || {
        id: 'db-sql',
        type: 'SQL',
        orm: 'Prisma',
      };

      for (const block of modelBlocks) {
        const fields = [];
        const indexes = [];
        let collectionName = null;

        const lines = block.body
          .split('\n')
          .map((l) => l.replace(/\/\/.*$/, '').trim())
          .filter(Boolean);

        for (const line of lines) {
          if (line.startsWith('@@map(')) {
            const mapMatch = line.match(/@@map\(\s*["']([^"']+)["']\s*\)/);
            if (mapMatch) collectionName = mapMatch[1];
            continue;
          }
          if (line.startsWith('@@index(') || line.startsWith('@@unique(')) {
            const idxMatch = line.match(/@@(index|unique)\(\s*\[([^\]]+)\]/);
            if (idxMatch) {
              const cols = idxMatch[2].split(',').map((s) => s.trim()).filter(Boolean);
              indexes.push({ fields: cols, unique: idxMatch[1] === 'unique' });
            }
            continue;
          }
          if (line.startsWith('@@')) continue;

          const parts = line.split(/\s+/);
          if (parts.length < 2) continue;

          const fname = parts[0];
          const rawType = parts[1];
          const attrs = parts.slice(2).join(' ');
          if (!fname || fname.startsWith('@')) continue;

          const isArray = rawType.endsWith('[]');
          const isOptional = rawType.endsWith('?');
          const baseType = rawType.replace(/[?[\]]/g, '');
          const isRelation =
            attrs.includes('@relation') ||
            (!PRISMA_SCALARS.has(baseType) && !enumNames.has(baseType) && modelNames.has(baseType));

          const defaultMatch = attrs.match(/@default\(([^)]+)\)/);
          fields.push({
            name: fname,
            type: isArray ? `[${baseType}]` : baseType,
            isArray,
            required: !isOptional && !isArray && !attrs.includes('@default('),
            primaryKey: attrs.includes('@id'),
            unique: attrs.includes('@unique') || attrs.includes('@id'),
            index: attrs.includes('@id') || attrs.includes('@unique'),
            ref: isRelation ? baseType : null,
            refPath: null,
            default: defaultMatch ? defaultMatch[1].trim() : null,
            enum: enumNames.has(baseType) ? [baseType] : null,
          });
        }

        models.push({
          id: `sql.public.${block.name.toLowerCase()}`,
          name: block.name,
          kind: 'table',
          collectionName,
          aliases: collectionName ? [collectionName] : [],
          databaseId: dbType.id,
          database: dbType.name || 'SQL Database',
          file: file.path,
          fields,
          indexes,
          evidence: [file.path],
          status: 'complete',
          confidence: 0.98,
        });
      }
    }

    return models;
  }
}

module.exports = { PrismaAdapter };
