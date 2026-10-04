function parseJSObject(code, startIndex = 0) {
  let pos = startIndex;
  
  function skipWhitespace() {
    while (pos < code.length) {
      if (/\s/.test(code[pos])) {
        pos++;
      } else if (code.startsWith('//', pos)) {
        while (pos < code.length && code[pos] !== '\n') pos++;
      } else if (code.startsWith('/*', pos)) {
        pos += 2;
        while (pos < code.length && !code.startsWith('*/', pos)) pos++;
        pos += 2;
      } else {
        break;
      }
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
    const obj = {};
    pos++; // skip '{'
    while (pos < code.length) {
      skipWhitespace();
      if (code[pos] === '}') {
        pos++;
        return obj;
      }
      
      let key;
      if (code[pos] === "'" || code[pos] === '"' || code[pos] === '`') {
        key = parseString();
      } else if (/[a-zA-Z0-9_$]/.test(code[pos])) {
        const start = pos;
        while (pos < code.length && /[a-zA-Z0-9_$]/.test(code[pos])) pos++;
        key = code.substring(start, pos);
      } else if (code[pos] === '[') {
        // Computed property, skip for now
        while (pos < code.length && code[pos] !== ']') pos++;
        pos++;
        key = 'computed';
      } else {
        // syntax error or spread?
        pos++;
        continue;
      }
      
      skipWhitespace();
      if (code[pos] === ':') {
        pos++; // skip ':'
        obj[key] = parseValue();
      } else {
        // shorthand property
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

  function parseString() {
    const quote = code[pos];
    pos++;
    let str = "";
    while (pos < code.length && code[pos] !== quote) {
      if (code[pos] === '\\') {
        pos++;
        str += code[pos];
      } else {
        str += code[pos];
      }
      pos++;
    }
    pos++;
    return str;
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

const sample = `
{
  name: { type: String, required: true, default: "User" },
  email: String,
  profile: {
    avatar: String,
    age: Number
  },
  roles: [{ type: String, enum: ['USER', 'ADMIN'] }],
  company: { type: Schema.Types.ObjectId, ref: 'Company' }
}
`;

console.log(JSON.stringify(parseJSObject(sample), null, 2));
