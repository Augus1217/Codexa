// Temporary test for luminance logic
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

console.log(hexToRgb("#f9f")); // should be {r: 255, g: 153, b: 255}
console.log(getLuminance(255, 153, 255)); // should be light
