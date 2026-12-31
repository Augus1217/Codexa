const SCHEMA_OPTION_KEYS = new Set([
  'timestamps', 'collection', 'toJSON', 'toObject', 'virtuals', 'versionKey',
  'strict', 'strictQuery', 'minimize', 'id', '_id', 'autoIndex', 'capped', 'discriminatorKey',
]);

const JS_MODEL_EXTENSIONS = new Set(['.js', '.ts', '.mjs', '.cjs']);

function normalizeTypeName(raw) {
  if (!raw || typeof raw !== 'string') return 'Mixed';
  return raw
    .replace(/^mongoose\.Schema\.Types\./, '')
    .replace(/^Schema\.Types\./, '')
    .replace(/^mongoose\.Types\./, '')
    .trim();
}

function skipBalancedExpression(code, startPos, stopAtCommaOrClose = true) {
  let pos = startPos;
  let parenDepth = 0;
  let braceDepth = 0;
  let bracketDepth = 0;

  while (pos < code.length) {
    const ch = code[pos];

    // Comments
    if (ch === '/' && code[pos + 1] === '/') {
      while (pos < code.length && code[pos] !== '\n') pos++;
      continue;
    }
    if (ch === '/' && code[pos + 1] === '*') {
      pos += 2;
      while (pos < code.length && !(code[pos] === '*' && code[pos + 1] === '/')) pos++;
      pos += 2;
      continue;
    }
    // Strings / template literals
    if (ch === "'" || ch === '"' || ch === '`') {
      const q = ch;
      pos++;
      while (pos < code.length && code[pos] !== q) {
        if (code[pos] === '\\') pos++;
        pos++;
      }
      pos++;
      continue;
    }
    // Regex literal heuristic (when preceded by expression boundary tokens)
    if (ch === '/' && code[pos + 1] !== '/' && code[pos + 1] !== '*') {
      let prevIdx = pos - 1;
      while (prevIdx >= 0 && /\s/.test(code[prevIdx])) prevIdx--;
      const prev = code[prevIdx];
      if (!prev || '=(,:;[!&|?+-*/%^~{}'.includes(prev)) {
        pos++;
        while (pos < code.length && code[pos] !== '/' && code[pos] !== '\n') {
          if (code[pos] === '\\') pos++;
          else if (code[pos] === '[') {
            while (pos < code.length && code[pos] !== ']' && code[pos] !== '\n') {
              if (code[pos] === '\\') pos++;
              pos++;
            }
          }
          pos++;
        }
        if (code[pos] === '/') {
          pos++;
          while (pos < code.length && /[gimsuy]/.test(code[pos])) pos++;
          continue;
        }
      }
    }

    if (stopAtCommaOrClose && parenDepth === 0 && braceDepth === 0 && bracketDepth === 0) {
      if (ch === ',' || ch === '}' || ch === ']') return pos;
    }

    if (ch === '(') parenDepth++;
    else if (ch === ')' && parenDepth > 0) parenDepth--;
    else if (ch === '{') braceDepth++;
    else if (ch === '}' && braceDepth > 0) braceDepth--;
    else if (ch === '[') bracketDepth++;
    else if (ch === ']' && bracketDepth > 0) bracketDepth--;
    pos++;
  }
  return pos;
}

function parseJSObject(code, startIndex = 0) {
  let pos = startIndex;

  function skipWhitespace() {
    while (pos < code.length) {
      if (/\s/.test(code[pos])) pos++;
      else if (code.startsWith('//', pos)) {
        while (pos < code.length && code[pos] !== '\n') pos++;
      } else if (code.startsWith('/*', pos)) {
        pos += 2;
        while (pos < code.length && !code.startsWith('*/', pos)) pos++;
        pos += 2;
      } else break;
    }
  }

  function parseString() {
    const quote = code[pos];
    pos++;
    let str = '';
    while (pos < code.length && code[pos] !== quote) {
      if (code[pos] === '\\') {
        pos++;
        if (pos < code.length) str += code[pos];
      } else {
        str += code[pos];
      }
      pos++;
    }
    if (pos < code.length) pos++;
    return str;
  }

  function parseNumber() {
    const start = pos;
    if (code[pos] === '-') pos++;
    while (pos < code.length && /[0-9.eE+\-]/.test(code[pos])) pos++;
    const num = Number(code.slice(start, pos));
    return Number.isNaN(num) ? code.slice(start, pos) : num;
  }

  function parseValue() {
    skipWhitespace();
    if (pos >= code.length) return null;
    const ch = code[pos];

    if (ch === '{') return parseObject();
    if (ch === '[') return parseArray();
    if (ch === "'" || ch === '"' || ch === '`') return parseString();
    if (ch === '/' && code[pos + 1] !== '/' && code[pos + 1] !== '*') {
      const end = skipBalancedExpression(code, pos, true);
      const raw = code.slice(pos, end).trim();
      pos = end;
      return { type: 'Expr', value: raw };
    }
    // Arrow function or function expression (skip safely so nested braces never leak)
    if (ch === '(' || code.startsWith('function', pos) || code.startsWith('async ', pos)) {
      const end = skipBalancedExpression(code, pos, true);
      const raw = code.slice(pos, end).trim();
      pos = end;
      return { type: 'Expr', value: raw.length > 40 ? 'fn()' : raw };
    }
    if (/[0-9\-]/.test(ch)) {
      return parseNumber();
    }

    const start = pos;
    while (pos < code.length && /[a-zA-Z0-9_$.]/.test(code[pos])) pos++;
    const ident = code.slice(start, pos);

    // Handle call expressions like Object.values(...), Date.now(), etc.
    skipWhitespace();
    if (code[pos] === '(' || code.startsWith('=>', pos)) {
      const end = skipBalancedExpression(code, pos, true);
      const fullExpr = (ident + code.slice(pos, end)).trim();
      pos = end;
      return { type: 'Expr', value: fullExpr.length > 48 ? `${ident}(...)` : fullExpr };
    }

    if (ident === 'true') return true;
    if (ident === 'false') return false;
    if (ident === 'null') return null;
    if (ident === 'undefined') return undefined;
    if (!ident) {
      pos = skipBalancedExpression(code, pos, true);
      return null;
    }
    return { type: 'Identifier', name: ident };
  }

  function parseObject() {
    const obj = {};
    pos++; // skip '{'
    while (pos < code.length) {
      skipWhitespace();
      if (pos >= code.length) break;
      if (code[pos] === '}') {
        pos++;
        return obj;
      }
      // Spread property ...other
      if (code.startsWith('...', pos)) {
        pos = skipBalancedExpression(code, pos + 3, true);
        skipWhitespace();
        if (code[pos] === ',') pos++;
        continue;
      }

      let key;
      if (code[pos] === "'" || code[pos] === '"' || code[pos] === '`') {
        key = parseString();
      } else if (/[a-zA-Z0-9_$]/.test(code[pos])) {
        const start = pos;
        while (pos < code.length && /[a-zA-Z0-9_$]/.test(code[pos])) pos++;
        key = code.slice(start, pos);
      } else if (code[pos] === '[') {
        pos = skipBalancedExpression(code, pos, true);
        key = null;
      } else {
        pos++;
        continue;
      }

      skipWhitespace();
      if (code[pos] === ':') {
        pos++;
        const val = parseValue();
        if (key) obj[key] = val;
      } else if (code[pos] === '(') {
        // Method shorthand: validator(v) { ... }
        pos = skipBalancedExpression(code, pos, true);
      } else if (key) {
        obj[key] = { type: 'Identifier', name: key };
      }

      skipWhitespace();
      if (code[pos] === ',') pos++;
    }
    return obj;
  }

  function parseArray() {
    const arr = [];
    pos++; // skip '['
    while (pos < code.length) {
      skipWhitespace();
      if (pos >= code.length) break;
      if (code[pos] === ']') {
        pos++;
        return arr;
      }
      arr.push(parseValue());
      skipWhitespace();
      if (code[pos] === ',') pos++;
    }
    return arr;
  }

  return parseValue();
}

function isRequiredFlag(val) {
  if (val === true) return true;
  if (Array.isArray(val) && val[0] === true) return true;
  return false;
}

function formatDefault(val) {
  if (val === undefined) return null;
  if (val === null) return 'null';
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (Array.isArray(val)) return val.length === 0 ? '[]' : '[...]';
  if (val?.type === 'Identifier') return val.name;
  if (val?.type === 'Expr') return val.value;
  return null;
}

function formatEnum(val) {
  if (!Array.isArray(val)) return null;
  const items = val
    .map((item) => {
      if (typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean') return String(item);
      if (item?.type === 'Identifier') return item.name;
      return null;
    })
    .filter(Boolean);
  return items.length > 0 ? items : null;
}

function isFieldDescriptorObject(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  if (obj.type === undefined) return false;
  return (
    obj.type?.type === 'Identifier' ||
    Array.isArray(obj.type) ||
    typeof obj.type === 'string'
  );
}

function convertAstToFields(obj, prefix = '') {
  const fields = [];
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.type === 'Identifier' || obj.type === 'Expr') {
    return fields;
  }

  for (const [key, value] of Object.entries(obj)) {
    if (!prefix && SCHEMA_OPTION_KEYS.has(key)) continue;
    const fieldPath = prefix ? `${prefix}.${key}` : key;
    if (value === null || value === undefined) continue;

    if (Array.isArray(value)) {
      const inner = value[0];
      if (!inner) {
        fields.push({ name: fieldPath, type: 'Array', isArray: true, required: false, unique: false, index: false, ref: null, refPath: null, default: null, enum: null });
      } else if (inner.type === 'Identifier') {
        fields.push({ name: fieldPath, type: `[${normalizeTypeName(inner.name)}]`, isArray: true, required: false, unique: false, index: false, ref: null, refPath: null, default: null, enum: null });
      } else if (isFieldDescriptorObject(inner)) {
        const innerType = Array.isArray(inner.type)
          ? 'Array'
          : typeof inner.type === 'string'
            ? inner.type
            : normalizeTypeName(inner.type.name);
        fields.push({
          name: fieldPath,
          type: `[${innerType}]`,
          isArray: true,
          required: isRequiredFlag(inner.required),
          unique: Boolean(inner.unique),
          index: Boolean(inner.index || inner.unique),
          ref: typeof inner.ref === 'string' ? inner.ref : null,
          refPath: typeof inner.refPath === 'string' ? inner.refPath : null,
          default: formatDefault(inner.default),
          enum: formatEnum(inner.enum),
        });
      } else if (typeof inner === 'object') {
        fields.push({ name: fieldPath, type: 'Array', isArray: true, required: false, unique: false, index: false, ref: null, refPath: null, default: null, enum: null });
        fields.push(...convertAstToFields(inner, fieldPath));
      }
      continue;
    }

    if (typeof value === 'object') {
      if (isFieldDescriptorObject(value)) {
        let typeName = 'Mixed';
        let isArray = false;
        let ref = typeof value.ref === 'string' ? value.ref : null;
        let refPath = typeof value.refPath === 'string' ? value.refPath : null;

        if (Array.isArray(value.type)) {
          isArray = true;
          const t0 = value.type[0];
          if (t0?.type === 'Identifier') typeName = `[${normalizeTypeName(t0.name)}]`;
          else if (isFieldDescriptorObject(t0)) {
            typeName = `[${normalizeTypeName(t0.type?.name)}]`;
            if (!ref && typeof t0.ref === 'string') ref = t0.ref;
            if (!refPath && typeof t0.refPath === 'string') refPath = t0.refPath;
          } else {
            typeName = 'Array';
          }
        } else if (value.type?.type === 'Identifier') {
          typeName = normalizeTypeName(value.type.name);
        } else if (typeof value.type === 'string') {
          typeName = value.type;
        }

        fields.push({
          name: fieldPath,
          type: typeName,
          isArray,
          required: isRequiredFlag(value.required),
          unique: Boolean(value.unique),
          index: Boolean(value.index || value.unique),
          ref,
          refPath,
          default: formatDefault(value.default),
          enum: formatEnum(value.enum),
        });
      } else if (value.type === 'Identifier') {
        fields.push({
          name: fieldPath,
          type: normalizeTypeName(value.name),
          isArray: false,
          required: false,
          unique: false,
          index: false,
          ref: null,
          refPath: null,
          default: null,
          enum: null,
        });
      } else if (value.type !== 'Expr') {
        fields.push(...convertAstToFields(value, fieldPath));
      }
    }
  }
  return fields;
}

function findMatchingBraceEnd(code, openBraceIdx) {
  let depth = 0;
  let i = openBraceIdx;
  while (i < code.length) {
    const ch = code[i];
    if (ch === '/' && code[i + 1] === '/') {
      while (i < code.length && code[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && code[i + 1] === '*') {
      i += 2;
      while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      const q = ch;
      i++;
      while (i < code.length && code[i] !== q) {
        if (code[i] === '\\') i++;
        i++;
      }
      i++;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  return -1;
}

function extractSchemaOptions(code, fieldsEndIdx) {
  let pos = fieldsEndIdx + 1;
  while (pos < code.length && /\s/.test(code[pos])) pos++;
  if (code[pos] !== ',') return {};
  pos++;
  while (pos < code.length && /\s/.test(code[pos])) pos++;
  if (code[pos] !== '{') return {};
  try {
    const parsed = parseJSObject(code, pos);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function extractIndexes(code, schemaVar) {
  if (!schemaVar) return [];
  const indexes = [];
  const escaped = schemaVar.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const idxPattern = new RegExp(`\\b${escaped}\\.index\\s*\\(\\s*\\{`, 'g');
  let match;
  while ((match = idxPattern.exec(code)) !== null) {
    const openIdx = code.indexOf('{', match.index);
    const closeIdx = findMatchingBraceEnd(code, openIdx);
    if (openIdx === -1 || closeIdx === -1) continue;
    try {
      const spec = parseJSObject(code, openIdx);
      const opts = extractSchemaOptions(code, closeIdx);
      const fieldNames = Object.keys(spec || {});
      if (fieldNames.length > 0) {
        indexes.push({ fields: fieldNames, unique: Boolean(opts.unique) });
      }
    } catch {
      // ignore malformed index definition
    }
  }
  return indexes;
}

function cleanFileBaseName(filePath = '') {
  const fileName = filePath.split('/').pop() || '';
  const base = fileName.includes('.') ? fileName.slice(0, fileName.lastIndexOf('.')) : fileName;
  return base.replace(/[-_.]?(model|schema)$/i, '');
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

class MongooseAdapter {
  extract(retrievedFiles, technologies) {
    const files = retrievedFiles.filter((f) => JS_MODEL_EXTENSIONS.has(f.extension));
    const dbType = technologies.find((d) => d.type === 'MongoDB') || {
      id: 'db-mongodb',
      name: 'MongoDB',
      type: 'MongoDB',
      orm: 'Mongoose',
    };

    const allSchemas = [];
    const registeredCalls = []; // { name, schemaVar, collectionName, file, hasSchemaArg }
    const lookupCalls = [];     // 1-arg calls like mongoose.model('Users')

    for (const file of files) {
      const content = file.content || '';
      if (!content.includes('Schema') && !content.includes('.model(')) continue;

      const fileBase = cleanFileBaseName(file.path);

      // 1. Parse all `new [mongoose.]Schema({ ... }, options?)` in this file
      const schemaPattern = /new\s+(?:mongoose\.)?Schema\s*\(\s*\{/g;
      let match;
      while ((match = schemaPattern.exec(content)) !== null) {
        const braceIdx = content.indexOf('{', match.index);
        if (braceIdx === -1) continue;
        const closeBraceIdx = findMatchingBraceEnd(content, braceIdx);
        if (closeBraceIdx === -1) continue;

        const beforeStr = content.slice(Math.max(0, match.index - 120), match.index);
        const varMatch = beforeStr.match(/(?:const|let|var)\s+(\w+)\s*=\s*$/);
        const schemaVar = varMatch ? varMatch[1] : null;
        const inlineModelMatch = beforeStr.match(/(?:new\s+)?(?:mongoose\.)?model\s*\(\s*['"`]([\w-]+)['"`]\s*,\s*$/);
        const inlineModelName = inlineModelMatch ? inlineModelMatch[1] : null;

        try {
          const ast = parseJSObject(content, braceIdx);
          const fields = convertAstToFields(ast);
          const options = extractSchemaOptions(content, closeBraceIdx);
          const indexes = extractIndexes(content, schemaVar);

          allSchemas.push({
            file: file.path,
            fileBase,
            schemaVar,
            inlineModelName,
            fields,
            options,
            indexes,
          });
        } catch {
          // ignore unparseable schema block
        }
      }

      // 2. Parse `[new] [mongoose.]model('Name', schemaRef?, 'collection'?)` outside comments
      const commentStripped = content
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
      const modelCallPattern = /(?:new\s+)?(?:mongoose\.)?model\s*\(\s*['"`]([\w-]+)['"`](?:\s*,\s*([^,)\s]+|\{[\s\S]*?\}|new\s+(?:mongoose\.)?Schema\s*\([\s\S]*?\)))?(?:\s*,\s*['"`]([\w-]+)['"`])?\s*\)/g;
      while ((match = modelCallPattern.exec(commentStripped)) !== null) {
        const modelName = match[1];
        const rawSchemaArg = match[2] ? match[2].trim() : null;
        const explicitCollection = match[3] || null;
        const isSchemaVar = rawSchemaArg && /^\w+$/.test(rawSchemaArg) ? rawSchemaArg : null;

        if (rawSchemaArg) {
          registeredCalls.push({
            name: modelName,
            schemaVar: isSchemaVar,
            collectionName: explicitCollection,
            file: file.path,
            fileBase,
            hasSchemaArg: true,
          });
        } else {
          lookupCalls.push({
            name: modelName,
            file: file.path,
            fileBase,
          });
        }
      }
    }

    const models = [];
    const consumedSchemas = new Set();
    const registeredNames = new Set();

    // Match registered calls ONLY against schemas declared in the SAME file first
    for (const call of registeredCalls) {
      let schemaEntry = allSchemas.find(
        (s) =>
          s.file === call.file &&
          ((call.schemaVar && s.schemaVar === call.schemaVar) ||
            s.inlineModelName === call.name),
      );
      if (!schemaEntry) {
        schemaEntry = allSchemas.find(
          (s) => !consumedSchemas.has(s) && s.file === call.file && call.hasSchemaArg,
        );
      }

      if (schemaEntry) consumedSchemas.add(schemaEntry);
      registeredNames.add(call.name.toLowerCase());

      const aliases = new Set();
      if (schemaEntry?.schemaVar) {
        const stripped = schemaEntry.schemaVar.replace(/Schema$/i, '');
        if (stripped && stripped.toLowerCase() !== call.name.toLowerCase()) aliases.add(stripped);
      }
      const collectionName = call.collectionName || (typeof schemaEntry?.options?.collection === 'string' ? schemaEntry.options.collection : null);
      if (collectionName && collectionName.toLowerCase() !== call.name.toLowerCase()) aliases.add(collectionName);
      if (call.fileBase && call.fileBase.toLowerCase() !== call.name.toLowerCase()) aliases.add(call.fileBase);

      models.push({
        id: `mongodb.${(collectionName || call.name).toLowerCase()}`,
        name: call.name,
        kind: 'collection',
        collectionName,
        aliases: Array.from(aliases),
        timestamps: Boolean(schemaEntry?.options?.timestamps),
        databaseId: dbType.id,
        database: dbType.name || 'MongoDB',
        file: call.file,
        fields: schemaEntry ? schemaEntry.fields : [],
        indexes: schemaEntry ? schemaEntry.indexes : [],
        evidence: [call.file],
        status: schemaEntry ? 'complete' : 'partial',
        confidence: schemaEntry ? 0.96 : 0.65,
      });
    }

    // Any Schema never passed to mongoose.model(...) is an embedded sub-schema
    for (const schema of allSchemas) {
      if (consumedSchemas.has(schema)) continue;
      const baseName = schema.inlineModelName || (schema.schemaVar ? schema.schemaVar.replace(/Schema$/i, '') : schema.fileBase || 'SubSchema');
      const finalName = capitalize(baseName);
      if (registeredNames.has(finalName.toLowerCase())) continue;

      const aliases = [];
      if (schema.schemaVar && schema.schemaVar.replace(/Schema$/i, '').toLowerCase() !== finalName.toLowerCase()) {
        aliases.push(schema.schemaVar.replace(/Schema$/i, ''));
      }

      models.push({
        id: `mongodb.subschema.${schema.file.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}.${finalName.toLowerCase()}`,
        name: finalName,
        kind: 'subschema',
        collectionName: null,
        aliases,
        timestamps: Boolean(schema.options?.timestamps),
        databaseId: dbType.id,
        database: dbType.name || 'MongoDB',
        file: schema.file,
        fields: schema.fields,
        indexes: schema.indexes,
        evidence: [schema.file],
        status: 'complete',
        confidence: 0.85,
      });
    }

    // Only keep 1-arg mongoose.model('Name') lookup calls if no model with that name exists anywhere
    for (const lookup of lookupCalls) {
      if (registeredNames.has(lookup.name.toLowerCase())) continue;
      // Skip if file already matches a registered model via singular/plural
      const lower = lookup.name.toLowerCase();
      const hasPluralMatch = registeredNames.has(`${lower}s`) || (lower.endsWith('s') && registeredNames.has(lower.slice(0, -1)));
      if (hasPluralMatch) continue;

      registeredNames.add(lower);
      models.push({
        id: `mongodb.ref.${lower}`,
        name: lookup.name,
        kind: 'collection',
        collectionName: null,
        aliases: [],
        timestamps: false,
        databaseId: dbType.id,
        database: dbType.name || 'MongoDB',
        file: lookup.file,
        fields: [],
        indexes: [],
        evidence: [lookup.file],
        status: 'partial',
        confidence: 0.45,
      });
    }

    return models;
  }
}

module.exports = { MongooseAdapter };
