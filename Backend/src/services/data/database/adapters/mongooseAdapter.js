function parseJSObject(code, startIndex = 0) {
  let pos = startIndex;
  function skipWhitespace() {
    while (pos < code.length) {
      if (/\s/.test(code[pos])) pos++;
      else if (code.startsWith('//', pos)) { while (pos < code.length && code[pos] !== '\n') pos++; }
      else if (code.startsWith('/*', pos)) {
        pos += 2;
        while (pos < code.length && !code.startsWith('*/', pos)) pos++;
        pos += 2;
      } else break;
    }
  }
  function parseValue() {
    skipWhitespace();
    if (pos >= code.length) return null;
    const char = code[pos];
    if (char === '{') return parseObject();
    if (char === '[') return parseArray();
    if (char === "'" || char === '"' || char === '`') return parseString();
    if (/[0-9\-]/.test(char)) return parseNumber();
    return parseIdentifierOrKeyword();
  }
  function parseObject() {
    const obj = {}; pos++; 
    while (pos < code.length) {
      skipWhitespace();
      if (code[pos] === '}') { pos++; return obj; }
      let key;
      if (code[pos] === "'" || code[pos] === '"' || code[pos] === '`') key = parseString();
      else if (/[a-zA-Z0-9_$]/.test(code[pos])) {
        const start = pos;
        while (pos < code.length && /[a-zA-Z0-9_$]/.test(code[pos])) pos++;
        key = code.substring(start, pos);
      } else if (code[pos] === '[') {
        while (pos < code.length && code[pos] !== ']') pos++;
        pos++; key = 'computed';
      } else { pos++; continue; }
      skipWhitespace();
      if (code[pos] === ':') { pos++; obj[key] = parseValue(); }
      else { obj[key] = { type: 'Identifier', name: key }; }
      skipWhitespace();
      if (code[pos] === ',') pos++;
    }
    return obj;
  }
  function parseArray() {
    const arr = []; pos++;
    while (pos < code.length) {
      skipWhitespace();
      if (code[pos] === ']') { pos++; return arr; }
      arr.push(parseValue());
      skipWhitespace();
      if (code[pos] === ',') pos++;
    }
    return arr;
  }
  function parseString() {
    const quote = code[pos]; pos++; let str = "";
    while (pos < code.length && code[pos] !== quote) {
      if (code[pos] === '\\') { pos++; str += code[pos]; }
      else { str += code[pos]; }
      pos++;
    }
    pos++; return str;
  }
  function parseNumber() {
    const start = pos;
    while (pos < code.length && /[0-9\.eE\-]/.test(code[pos])) pos++;
    return parseFloat(code.substring(start, pos));
  }
  function parseIdentifierOrKeyword() {
    const start = pos;
    while (pos < code.length && /[a-zA-Z0-9_$\.]/.test(code[pos])) pos++;
    if (pos === start) { pos++; }
    const val = code.substring(start, pos);
    if (val === 'true') return true;
    if (val === 'false') return false;
    if (val === 'null') return null;
    return { type: 'Identifier', name: val };
  }
  return parseValue();
}

function convertAstToFields(obj, prefix = '') {
  let fields = [];
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.type === 'Identifier') return fields;
  
  for (const [key, value] of Object.entries(obj)) {
    if (['timestamps', 'collection', 'toJSON', 'toObject', 'virtuals'].includes(key)) continue;
    const fieldPath = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object') {
      if (Array.isArray(value)) {
        let inner = value[0];
        if (inner && inner.type === 'Identifier') {
          fields.push({ name: fieldPath, type: `[${inner.name}]`, required: false, ref: null });
        } else if (inner && typeof inner === 'object') {
          if (inner.type && inner.type.type === 'Identifier') {
            fields.push({ name: fieldPath, type: `[${inner.type.name}]`, required: inner.required === true, ref: inner.ref || null });
          } else {
            fields.push({ name: fieldPath, type: 'Array', required: false, ref: null });
            fields.push(...convertAstToFields(inner, fieldPath));
          }
        }
      } else if (value.type && value.type.type === 'Identifier') {
        fields.push({
          name: fieldPath, type: value.type.name, required: value.required === true,
          ref: value.ref || null, default: value.default !== undefined ? String(value.default) : null,
          enum: Array.isArray(value.enum) ? value.enum : null
        });
      } else if (value.type === 'Identifier') {
        fields.push({ name: fieldPath, type: value.name, required: false, ref: null });
      } else {
        fields.push(...convertAstToFields(value, fieldPath));
      }
    }
  }
  return fields;
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

class MongooseAdapter {
  extract(retrievedFiles, technologies) {
    const models = [];
    
    // Only parse js/ts files
    const files = retrievedFiles.filter(f => f.extension === '.js' || f.extension === '.ts');
    
    for (const file of files) {
      const content = file.content;
      const schemaPattern = /new\s+(?:mongoose\.)?Schema\s*\(\s*\{/g;
      let match;
      
      while ((match = schemaPattern.exec(content)) !== null) {
        const braceIdx = content.indexOf('{', match.index);
        if (braceIdx === -1) continue;
        
        let schemaVarName = null;
        let registeredModelName = null;
        
        const beforeStr = content.substring(Math.max(0, match.index - 50), match.index);
        const varMatch = beforeStr.match(/(?:const|let|var)\s+(\w+)\s*=\s*$/);
        if (varMatch) schemaVarName = varMatch[1];
        
        const modelMatch = beforeStr.match(/(?:mongoose\.)?model\s*\(\s*['"`](\w+)['"`]\s*,\s*$/);
        if (modelMatch) registeredModelName = modelMatch[1];
        
        const fallbackName = registeredModelName || (schemaVarName ? schemaVarName.replace(/Schema$/i, '') : 'UnknownModel');
        
        try {
          const ast = parseJSObject(content, braceIdx);
          const fields = convertAstToFields(ast);
          
          const dbType = technologies.find(d => d.type === 'MongoDB') || { id: 'mongodb-default', type: 'MongoDB', orm: 'Mongoose' };
          models.push({
            id: `mongodb.default.${fallbackName.toLowerCase()}`,
            name: capitalize(fallbackName),
            kind: 'collection',
            databaseId: dbType.id,
            file: file.path,
            fields,
            evidence: [file.path],
            status: 'complete',
            _schemaVar: schemaVarName
          });
        } catch (e) {}
      }
      
      const modelPattern2 = /(?:mongoose\.)?model\s*\(\s*['"`](\w+)['"`](?:\s*,\s*(\w+))?/g;
      while ((match = modelPattern2.exec(content)) !== null) {
        const name = match[1];
        const schemaRef = match[2];
        
        const existing = models.find(m => m.name.toLowerCase() === name.toLowerCase() || (schemaRef && m._schemaVar === schemaRef));
        if (existing) {
          existing.name = name;
          existing.id = `mongodb.default.${name.toLowerCase()}`;
        } else {
          const dbType = technologies.find(d => d.type === 'MongoDB') || { id: 'mongodb-default', type: 'MongoDB', orm: 'Mongoose' };
          models.push({
            id: `mongodb.default.${name.toLowerCase()}`,
            name,
            kind: 'collection',
            databaseId: dbType.id,
            file: file.path,
            fields: [],
            evidence: [file.path],
            status: 'partial'
          });
        }
      }
    }

    models.forEach(m => delete m._schemaVar);
    return models;
  }
}

module.exports = { MongooseAdapter };
