class SqlAdapter {
  extract(retrievedFiles, technologies) {
    const models = [];
    
    const sqlFiles = retrievedFiles.filter(f => f.extension === '.sql');
    
    for (const file of sqlFiles) {
      const content = file.content;
      
      const createTableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([`"']?[\w.]+[`"']?)\s*\(([\s\S]*?)\);/gi;
      let match;
      
      while ((match = createTableRegex.exec(content)) !== null) {
        let tableName = match[1].replace(/[`"']/g, '');
        // handle schema.table
        if (tableName.includes('.')) {
          tableName = tableName.split('.').pop();
        }
        const body = match[2];
        const fields = [];
        
        const lines = body.split(',\n').map(l => l.trim()).filter(l => l && !l.startsWith('--'));
        for (const line of lines) {
          const parts = line.split(/\s+/);
          if (parts.length >= 2) {
            const fname = parts[0].replace(/[`"']/g, '');
            // ignore constraints
            if (['PRIMARY', 'FOREIGN', 'UNIQUE', 'CHECK', 'CONSTRAINT', 'KEY'].includes(fname.toUpperCase())) continue;
            
            const ftype = parts[1];
            fields.push({
              name: fname,
              type: ftype,
              required: line.toUpperCase().includes('NOT NULL'),
              ref: null // resolution handles references
            });
          }
        }
        
        const dbType = technologies.find(d => d.type === 'SQL') || { id: 'sql-raw', type: 'SQL', orm: 'Raw SQL' };
        models.push({
          id: `postgres.public.${tableName.toLowerCase()}`,
          name: tableName,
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

module.exports = { SqlAdapter };
