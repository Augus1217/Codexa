const ast = {
  type: 'element',
  tagName: 'code',
  children: [
    { type: 'text', value: 'graph TD\n' },
    { type: 'text', value: '  A-->B\n' }
  ]
};
const textContent = ast.children.map(c => c.value).join('');
console.log(textContent);
