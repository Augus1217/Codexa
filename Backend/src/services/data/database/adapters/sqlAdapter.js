function stripSqlComments(sql) {
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/--[^\n]*/g, '');
}

function splitTopLevelCommas(body) {
  const parts = [];
  let depth = 0;
  let start = 0;
  let inQuote = null;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (inQuote) {
      if (ch === inQuote && body[i - 1] !== '\\') inQuote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') inQuote = ch;
    else if (ch === '(') depth++;
    else if (ch === ')' && depth > 0) depth--;
    else if (ch === ',' && depth === 0) {
      parts.push(body.slice(start, i).trim());
      start = i + 1;
    }
  }
  const tail = body.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

function cleanIdentifier(raw = '') {
  const cleaned = raw.trim().replace(/[`"'\[\]]/g, '');
  return cleaned.includes('.') ? cleaned.split('.').pop() : cleaned;
}

class SqlAdapter {
  extract(retrievedFiles, technologies) {
    const modelMap = new Map();
    const sqlFiles = retrievedFiles.filter((f) => f.extension === '.sql');
    const dbType = technologies.find((d) => ['SQL', 'PostgreSQL', 'MySQL', 'SQLite'].includes(d.type)) || {
      id: 'db-sql',
      type: 'SQL',
      orm: 'Raw SQL',
    };

    for (const file of sqlFiles) {
      const content = stripSqlComments(file.content || '');

      // 1. CREATE TABLE blocks (balanced paren aware)
      const createTableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([`"'\[\]\w.]+)\s*\(/gi;
      let match;
      while ((match = createTableRegex.exec(content)) !== null) {
        const tableName = cleanIdentifier(match[1]);
        const openIdx = match.index + match[0].length - 1;
        let depth = 1;
        let i = openIdx + 1;
        while (i < content.length && depth > 0) {
          if (content[i] === '(') depth++;
          else if (content[i] === ')') depth--;
          i++;
        }
        if (depth !== 0) continue;

        const body = content.slice(openIdx + 1, i - 1);
        const entries = splitTopLevelCommas(body);
        const fields = [];
        const indexes = [];
        const tableFks = [];

        for (const entry of entries) {
          const upper = entry.toUpperCase();
          // Table-level FOREIGN KEY constraint
          if (/^(CONSTRAINT\s+\S+\s+)?FOREIGN\s+KEY\b/i.test(entry)) {
            const fkMatch = entry.match(/FOREIGN\s+KEY\s*\(([^)]+)\)\s*REFERENCES\s+([`"'\[\]\w.]+)/i);
            if (fkMatch) {
              const col = cleanIdentifier(fkMatch[1].split(',')[0]);
              const target = cleanIdentifier(fkMatch[2]);
              tableFks.push({ col: col.toLowerCase(), target });
            }
            continue;
          }
          // Table-level PRIMARY KEY / UNIQUE
          if (/^(CONSTRAINT\s+\S+\s+)?PRIMARY\s+KEY\b/i.test(entry)) {
            const pkMatch = entry.match(/PRIMARY\s+KEY\s*\(([^)]+)\)/i);
            if (pkMatch) {
              const cols = pkMatch[1].split(',').map((c) => cleanIdentifier(c));
              indexes.push({ fields: cols, unique: true });
            }
            continue;
          }
          if (/^(CONSTRAINT\s+\S+\s+)?UNIQUE\b/i.test(entry)) {
            const uqMatch = entry.match(/UNIQUE(?:\s+KEY|\s+INDEX)?(?:\s+\S+)?\s*\(([^)]+)\)/i);
            if (uqMatch) {
              const cols = uqMatch[1].split(',').map((c) => cleanIdentifier(c));
              indexes.push({ fields: cols, unique: true });
            }
            continue;
          }
          if (/^(CHECK|KEY|INDEX|FULLTEXT|SPATIAL)\b/i.test(upper)) continue;

          const colMatch = entry.match(/^([`"'\[\]\w]+)\s+([a-zA-Z0-9_]+(?:\s*\([^)]*\))?)/);
          if (!colMatch) continue;

          const fname = cleanIdentifier(colMatch[1]);
          const ftype = colMatch[2].replace(/\s+/g, '');
          const refMatch = entry.match(/\bREFERENCES\s+([`"'\[\]\w.]+)/i);
          const defaultMatch = entry.match(/\bDEFAULT\s+('(?:[^'\\]|\\.)*'|[^\s,]+)/i);

          fields.push({
            name: fname,
            type: ftype,
            isArray: /\[\]$/.test(ftype) || /\bARRAY\b/i.test(entry),
            required: /\bNOT\s+NULL\b/i.test(entry) || /\bPRIMARY\s+KEY\b/i.test(entry),
            primaryKey: /\bPRIMARY\s+KEY\b/i.test(entry),
            unique: /\bUNIQUE\b/i.test(entry) || /\bPRIMARY\s+KEY\b/i.test(entry),
            index: /\bPRIMARY\s+KEY\b/i.test(entry) || /\bUNIQUE\b/i.test(entry),
            ref: refMatch ? cleanIdentifier(refMatch[1]) : null,
            refPath: null,
            default: defaultMatch ? defaultMatch[1] : null,
            enum: null,
          });
        }

        // Apply table-level FKs
        for (const fk of tableFks) {
          const targetField = fields.find((f) => f.name.toLowerCase() === fk.col);
          if (targetField) targetField.ref = fk.target;
        }

        modelMap.set(tableName.toLowerCase(), {
          id: `sql.public.${tableName.toLowerCase()}`,
          name: tableName,
          kind: 'table',
          collectionName: tableName,
          aliases: [],
          databaseId: dbType.id,
          database: dbType.name || 'SQL Database',
          file: file.path,
          fields,
          indexes,
          evidence: [file.path],
          status: 'complete',
          confidence: 0.95,
        });
      }

      // 2. ALTER TABLE ... ADD FOREIGN KEY
      const alterFkRegex = /ALTER\s+TABLE\s+(?:ONLY\s+)?([`"'\[\]\w.]+)[\s\S]*?FOREIGN\s+KEY\s*\(([^)]+)\)\s*REFERENCES\s+([`"'\[\]\w.]+)/gi;
      while ((match = alterFkRegex.exec(content)) !== null) {
        const tableKey = cleanIdentifier(match[1]).toLowerCase();
        const colKey = cleanIdentifier(match[2].split(',')[0]).toLowerCase();
        const target = cleanIdentifier(match[3]);
        const entity = modelMap.get(tableKey);
        if (entity) {
          const field = entity.fields.find((f) => f.name.toLowerCase() === colKey);
          if (field) field.ref = target;
        }
      }

      // 3. CREATE [UNIQUE] INDEX ... ON table (col1, col2)
      const indexRegex = /CREATE\s+(UNIQUE\s+)?INDEX\s+(?:IF\s+NOT\s+EXISTS\s+)?\S+\s+ON\s+([`"'\[\]\w.]+)(?:\s+USING\s+\w+)?\s*\(([^)]+)\)/gi;
      while ((match = indexRegex.exec(content)) !== null) {
        const tableKey = cleanIdentifier(match[2]).toLowerCase();
        const cols = match[3].split(',').map((c) => cleanIdentifier(c.split(/\s+/)[0])).filter(Boolean);
        const entity = modelMap.get(tableKey);
        if (entity && cols.length > 0) {
          entity.indexes.push({ fields: cols, unique: Boolean(match[1]) });
        }
      }
    }

    return Array.from(modelMap.values());
  }
}

module.exports = { SqlAdapter };
