const { JSDOM } = require('jsdom');
const dom = new JSDOM();
const parser = new dom.window.DOMParser();

const svgString = `
<svg viewBox="0 0 100 100">
  <g class="node" id="node1">
    <rect fill="#f9a8d4"></rect>
    <text>Test</text>
  </g>
</svg>
`;

const doc = parser.parseFromString(svgString, "image/svg+xml");
const svgEl = doc.querySelector("svg");

const getLuminance = (r, g, b) => {
    const a = [r, g, b].map((v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
};

const hexToRgb = (hex) => {
    if (!hex) return null;
    let h = hex.replace("#", "").trim();
    if (h.length === 3) h = h.split("").map(c => c + c).join("");
    if (h.length === 8) h = h.substring(0, 6);
    if (h.length !== 6) return null;
    return { r: parseInt(h.substring(0,2), 16), g: parseInt(h.substring(2,4), 16), b: parseInt(h.substring(4,6), 16) };
};

const nodes = svgEl.querySelectorAll(".node, .cluster");
nodes.forEach(node => {
    const bgEl = node.querySelector("rect, polygon, circle, ellipse, path");
    if (!bgEl) return;

    let fill = bgEl.getAttribute("fill") || bgEl.style.fill;
    
    // Also try to extract from style attribute
    if (!fill || fill === 'none') {
       const style = bgEl.getAttribute('style');
       if (style) {
           const match = style.match(/fill:\s*([^;]+)/);
           if (match) fill = match[1].trim();
       }
    }

    if (fill && fill !== "none" && fill !== "transparent" && fill !== "rgba(0, 0, 0, 0)") {
        let rgb = null;
        if (fill.startsWith("rgb")) {
            const m = fill.match(/\d+/g);
            if (m && m.length >= 3) rgb = { r: parseInt(m[0]), g: parseInt(m[1]), b: parseInt(m[2]) };
        } else if (fill.startsWith("#")) {
            rgb = hexToRgb(fill);
        }

        if (rgb) {
            const lum = getLuminance(rgb.r, rgb.g, rgb.b);
            const targetColor = lum > 0.45 ? "#18181b" : "#f4f4f5";

            const textNodes = node.querySelectorAll("text, tspan, .nodeLabel, foreignObject div, foreignObject span, foreignObject p");
            textNodes.forEach(t => {
                t.setAttribute("style", (t.getAttribute("style") || "") + `; color: ${targetColor} !important; fill: ${targetColor} !important;`);
            });
        }
    }
});

console.log(svgEl.outerHTML);
