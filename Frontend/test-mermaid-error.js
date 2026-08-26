const toString = (node) => {
    if (node.type === 'text') return node.value;
    if (node.children) return node.children.map(toString).join('');
    return '';
}
console.log(toString({ type: 'element', children: [{ type: 'text', value: 'hello' }, { type: 'element', children: [{ type: 'text', value: ' world' }] }] }));
