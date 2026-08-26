import mermaid from 'mermaid';
async function test() {
    mermaid.initialize({ startOnLoad: false });
    const res = await mermaid.render('test-id', 'graph TD\nA-->B');
    console.log(res.svg);
}
test();
