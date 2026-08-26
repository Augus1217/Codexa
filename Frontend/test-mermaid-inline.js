import mermaid from 'mermaid';

const code = `
flowchart TD
  A[Start Node]
  B[Phase 1]
  style B fill:#f9a8d4,stroke:#333
`;

mermaid.initialize({ startOnLoad: false, theme: 'dark' });
mermaid.render('graph1', code).then(({ svg }) => {
  console.log(svg.substring(0, 1000));
  // check if fill:#f9a8d4 is inline
});
