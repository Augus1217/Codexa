class PrismaAdapter {
  extract(retrievedFiles, technologies) {
    const models = [];
    
    const prismaFiles = retrievedFiles.filter(f => f.extension === '.prisma');
    
    for (const file of prismaFiles) {
      const content = file.content;
      const modelPattern = /model\s+(\w+)\s*\{([^}]+)\}/g;
      let match;
      
      while ((match = modelPattern.exec(content)) !== null) {
        const modelName = match[1];
        const body = match[2];
        const fields = [];
        
        const lines = body.split('\n').filter(l => l.trim() && !l.trim().startsWith('//') && !l.trim().startsWith('@@'));
        for (const line of lines) {
          const parts = line.trim().split(/\s+/);
          if (parts.length >= 2) {
            const fname = parts[0];
            const ftype = parts[1];
            if (fname && !fname.startsWith('@')) {
              fields.push({
                name: fname,
                type: ftype.replace('?', '').replace('[]', ''),
                required: !ftype.includes('?'),
                ref: ftype.includes('@relation') ? 'relation' : null // will be resolved later
              });
            }
          }
        }
        
        const dbType = technologies.find(d => d.type === 'SQL') || { id: 'sql-prisma', type: 'SQL', orm: 'Prisma' };
        models.push({
          id: `postgres.public.${modelName.toLowerCase()}`,
          name: modelName,
          kind: 'table',
          databaseId: dbType.id,
          file: file.path,
          fields,
          evidence: [file.path],
          status: 'complete'
        });
      }
    }
    
    return models;
  }
}

module.exports = { PrismaAdapter };
