function convertAstToFields(obj, prefix = '') {
  let fields = [];
  
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.type === 'Identifier') {
    return fields;
  }
  
  for (const [key, value] of Object.entries(obj)) {
    if (['timestamps', 'collection', 'toJSON', 'toObject'].includes(key)) continue;
    
    const fieldPath = prefix ? `${prefix}.${key}` : key;
    
    if (value && typeof value === 'object') {
      if (Array.isArray(value)) {
        // Array of something
        let inner = value[0];
        if (inner && inner.type === 'Identifier') {
          fields.push({
            name: fieldPath,
            type: `[${inner.name}]`,
            required: false,
            ref: null
          });
        } else if (inner && typeof inner === 'object') {
          if (inner.type && inner.type.type === 'Identifier') {
            fields.push({
              name: fieldPath,
              type: `[${inner.type.name}]`,
              required: inner.required === true,
              ref: inner.ref || null
            });
          } else {
            fields.push({
              name: fieldPath,
              type: 'Array',
              required: false,
              ref: null
            });
            fields.push(...convertAstToFields(inner, fieldPath));
          }
        }
      } else if (value.type && value.type.type === 'Identifier') {
        // Regular mongoose field object
        fields.push({
          name: fieldPath,
          type: value.type.name,
          required: value.required === true,
          ref: value.ref || null,
          default: value.default !== undefined ? String(value.default) : null,
          enum: Array.isArray(value.enum) ? value.enum : null
        });
      } else if (value.type === 'Identifier') {
        // Shorthand mongoose field like name: String
        fields.push({
          name: fieldPath,
          type: value.name,
          required: false,
          ref: null
        });
      } else {
        // Nested schema
        fields.push(...convertAstToFields(value, fieldPath));
      }
    }
  }
  return fields;
}

const parseJSObject = require('fs').readFileSync('parse_test.js', 'utf8').match(/function parseJSObject[\s\S]+return parseValue\(\);\n\}/)[0];
eval(parseJSObject);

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

const ast = parseJSObject(sample);
console.log(JSON.stringify(convertAstToFields(ast), null, 2));
