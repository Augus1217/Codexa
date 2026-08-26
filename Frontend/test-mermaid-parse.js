import mermaid from 'mermaid';
async function test() {
    mermaid.initialize({ startOnLoad: false });
    try {
        await mermaid.parse("graph TD\nA-->B");
        console.log("Success");
    } catch (e) {
        console.log("Error:", e);
    }
}
test();
