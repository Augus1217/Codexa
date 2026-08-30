import { createImage } from './cropImage';

export default async function burnTextToImage(imageSrc, textData) {
    const { text, color, relativeX, relativeY, relativeFontSize } = textData;
    
    if (!text.trim()) {
        const response = await fetch(imageSrc);
        return await response.blob();
    }

    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) return null;

    canvas.width = image.width;
    canvas.height = image.height;

    // Draw original image
    ctx.drawImage(image, 0, 0);

    // Calculate actual pixel values based on the original image dimensions
    const actualX = relativeX * canvas.width;
    const actualY = relativeY * canvas.height;
    
    // Base font size on the image height so it scales proportionally
    const fontSize = relativeFontSize * canvas.height;

    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Optional: Add a subtle shadow for readability on mixed backgrounds
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;

    // Support multiline text
    const lines = text.split('\n');
    const lineHeight = fontSize * 1.2;
    // Adjust starting Y so the block of text remains vertically centered at actualY
    const totalHeight = lines.length * lineHeight;
    let startY = actualY - (totalHeight / 2) + (lineHeight / 2);

    lines.forEach(line => {
        ctx.fillText(line, actualX, startY);
        startY += lineHeight;
    });

    return new Promise((resolve) => {
        canvas.toBlob((blob) => {
            resolve(blob);
        }, 'image/jpeg', 0.95);
    });
}
