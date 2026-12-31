function normalizeKey(value = '') {
  return String(value).toLowerCase().replace(/[^a-z0-9]/g, '');
}

function getInflections(key) {
  const keys = new Set([key]);
  if (key.endsWith('ies') && key.length > 3) {
    keys.add(`${key.slice(0, -3)}y`);
  } else if (key.endsWith('es') && key.length > 3) {
    keys.add(key.slice(0, -2));
    keys.add(key.slice(0, -1));
  } else if (key.endsWith('s') && key.length > 2) {
    keys.add(key.slice(0, -1));
  } else {
    keys.add(`${key}s`);
    if (key.endsWith('y') && key.length > 1) keys.add(`${key.slice(0, -1)}ies`);
  }
  return Array.from(keys);
}

class RelationshipResolver {
  resolve(entities) {
    const relationships = [];
    const exactMap = new Map();
    const aliasMap = new Map();
    const collectionMap = new Map();
    const inflectedMap = new Map();

    // Register lookup tables with descending precision priority
    for (const entity of entities) {
      const exactKey = normalizeKey(entity.name);
      if (exactKey && !exactMap.has(exactKey)) exactMap.set(exactKey, entity);

      if (entity.collectionName) {
        const colKey = normalizeKey(entity.collectionName);
        if (colKey && !collectionMap.has(colKey)) collectionMap.set(colKey, entity);
      }

      if (Array.isArray(entity.aliases)) {
        for (const alias of entity.aliases) {
          const aliasKey = normalizeKey(alias);
          if (aliasKey && !aliasMap.has(aliasKey)) aliasMap.set(aliasKey, entity);
        }
      }

      for (const variant of getInflections(exactKey)) {
        if (variant && !inflectedMap.has(variant)) inflectedMap.set(variant, entity);
      }
      if (entity.collectionName) {
        for (const variant of getInflections(normalizeKey(entity.collectionName))) {
          if (variant && !inflectedMap.has(variant)) inflectedMap.set(variant, entity);
        }
      }
    }

    const matchTarget = (rawRef) => {
      const key = normalizeKey(rawRef);
      if (!key) return { entity: null, method: 'unresolved' };
      if (exactMap.has(key)) {
        const ent = exactMap.get(key);
        return { entity: ent, method: ent.name === rawRef ? 'exact' : 'case' };
      }
      if (collectionMap.has(key)) return { entity: collectionMap.get(key), method: 'collection' };
      if (aliasMap.has(key)) return { entity: aliasMap.get(key), method: 'alias' };
      for (const variant of getInflections(key)) {
        if (inflectedMap.has(variant)) return { entity: inflectedMap.get(variant), method: 'plural' };
      }
      return { entity: null, method: 'unresolved' };
    };

    for (const entity of entities) {
      if (!Array.isArray(entity.fields)) continue;

      for (const field of entity.fields) {
        if (field.refPath) {
          // Dynamic polymorphic reference (e.g. refPath: 'entityType')
          relationships.push({
            id: `rel-${entity.id}-${field.name}`,
            source: entity.name,
            target: `Dynamic (${field.refPath})`,
            sourceId: entity.id,
            targetId: null,
            field: field.name,
            isArray: Boolean(field.isArray || field.type?.includes('[')),
            refPath: field.refPath,
            resolved: true,
            resolutionMethod: 'polymorphic',
          });
          continue;
        }

        if (!field.ref) continue;
        const { entity: targetEntity, method } = matchTarget(field.ref);
        const isResolved = Boolean(targetEntity);
        if (isResolved) {
          field.resolvedRef = targetEntity.name;
        }

        relationships.push({
          id: `rel-${entity.id}-${field.name}`,
          source: entity.name,
          target: isResolved ? targetEntity.name : field.ref,
          originalRef: field.ref,
          sourceId: entity.id,
          targetId: isResolved ? targetEntity.id : null,
          field: field.name,
          isArray: Boolean(field.isArray || field.type?.includes('[')),
          resolved: isResolved,
          resolutionMethod: method,
        });
      }
    }

    return relationships;
  }
}

module.exports = { RelationshipResolver };
