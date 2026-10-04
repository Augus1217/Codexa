function detectMongooseModels(content, filePath, databases) {
  const models = [];
  
  // Custom parsers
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

  const schemaPattern = /new\s+(?:mongoose\.)?Schema\s*\(\s*\{/g;
  let match;
  
  while ((match = schemaPattern.exec(content)) !== null) {
    const braceIdx = content.indexOf('{', match.index);
    if (braceIdx === -1) continue;
    
    let schemaVarName = null;
    let registeredModelName = null;
    
    // Look backwards to see if assigned to a variable
    const beforeStr = content.substring(Math.max(0, match.index - 50), match.index);
    const varMatch = beforeStr.match(/(?:const|let|var)\s+(\w+)\s*=\s*$/);
    if (varMatch) {
      schemaVarName = varMatch[1];
    }
    
    // Look backwards to see if it's inside mongoose.model("Name", new Schema(...))
    const modelMatch = beforeStr.match(/(?:mongoose\.)?model\s*\(\s*['"`](\w+)['"`]\s*,\s*$/);
    if (modelMatch) {
      registeredModelName = modelMatch[1];
    }
    
    const fallbackName = registeredModelName || (schemaVarName ? schemaVarName.replace(/Schema$/i, '') : 'UnknownModel');
    
    try {
      const ast = parseJSObject(content, braceIdx);
      const fields = convertAstToFields(ast);
      
      const dbType = databases.find(d => d.type === 'mongodb');
      models.push({
        id: `model-${fallbackName.toLowerCase()}`,
        name: capitalize(fallbackName),
        file: filePath,
        database: dbType ? dbType.id : null,
        fields,
        evidence: [filePath],
        confidence: 0.85,
        _schemaVar: schemaVarName
      });
    } catch (e) {}
  }
  
  // Pass 2: Detect model("Name", schemaVar) to link them up and catch models without inline schemas
  const modelPattern2 = /(?:mongoose\.)?model\s*\(\s*['"`](\w+)['"`](?:\s*,\s*(\w+))?/g;
  while ((match = modelPattern2.exec(content)) !== null) {
    const name = match[1];
    const schemaRef = match[2];
    
    const existing = models.find(m => m.name.toLowerCase() === name.toLowerCase() || (schemaRef && m._schemaVar === schemaRef));
    if (existing) {
      existing.name = name; 
      existing.id = `model-${name.toLowerCase()}`;
      existing.confidence = 0.95; 
    } else {
      const dbType = databases.find(d => d.type === 'mongodb');
      models.push({
        id: `model-${name.toLowerCase()}`,
        name,
        file: filePath,
        database: dbType ? dbType.id : null,
        fields: [],
        evidence: [filePath],
        confidence: 0.7
      });
    }
  }

  models.forEach(m => delete m._schemaVar);
  return models;
}
function capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1); }
const sample1 = `
const UserSchema = new mongoose.Schema({
    name: String
});
module.exports = mongoose.model("User", UserSchema);
`;
const sample2 = `
export default mongoose.model("Project", new Schema({
    title: {type: String, required: true},
    owner: {type: Schema.Types.ObjectId, ref: 'User'}
}));
`;
console.log(JSON.stringify(detectMongooseModels(sample1, 'file1.js', [{type: 'mongodb'}]), null, 2));
console.log(JSON.stringify(detectMongooseModels(sample2, 'file2.js', [{type: 'mongodb'}]), null, 2));
