class RelationshipResolver {
  resolve(entities) {
    const relationships = [];
    const entityMap = new Map();
    
    // Map entities by normalized lowercase name
    for (const entity of entities) {
      entityMap.set(entity.name.toLowerCase(), entity);
    }
    
    for (const entity of entities) {
      if (!entity.fields) continue;
      
      for (const field of entity.fields) {
        if (field.ref) {
          const targetName = field.ref.toLowerCase();
          const isResolved = entityMap.has(targetName);
          
          relationships.push({
            id: `rel-${entity.id}-${field.name}`,
            source: entity.name,
            target: isResolved ? entityMap.get(targetName).name : field.ref,
            sourceId: entity.id,
            targetId: isResolved ? entityMap.get(targetName).id : null,
            field: field.name,
            resolved: isResolved
          });
        }
      }
    }
    
    return relationships;
  }
}

module.exports = { RelationshipResolver };
