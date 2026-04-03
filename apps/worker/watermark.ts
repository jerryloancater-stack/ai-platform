import sharp from 'sharp';

/**
 * Apply a semi-transparent text watermark to an image buffer.
 * Uses sharp to composite an SVG watermark onto the image.
 */
export async function applyWatermark(imageBuffer: Buffer, text: string = 'ai-platform.com'): Promise<Buffer> {
  try {
    // Get image metadata to determine dimensions
    const metadata = await sharp(imageBuffer).metadata();
    const width = metadata.width || 1024;
    const height = metadata.height || 1024;

    // Calculate watermark size relative to image
    const fontSize = Math.max(16, Math.floor(width * 0.025));
    const padding = Math.floor(fontSize * 1.5);

    // Create SVG watermark
    const svgWatermark = createWatermarkSVG(text, fontSize, padding, width, height);

    const watermarkedBuffer = await sharp(imageBuffer)
      .composite([
        {
          input: Buffer.from(svgWatermark),
          top: 0,
          left: 0,
        },
      ])
      .png()
      .toBuffer();

    return watermarkedBuffer;
  } catch (error) {
    console.error('[Watermark] Failed to apply watermark:', error);
    // Return original buffer if watermark fails
    return imageBuffer;
  }
}

function createWatermarkSVG(
  text: string,
  fontSize: number,
  padding: number,
  imageWidth: number,
  imageHeight: number
): string {
  const textWidth = text.length * (fontSize * 0.6);
  const x = imageWidth - textWidth - padding;
  const y = imageHeight - padding;

  return `
    <svg width="${imageWidth}" height="${imageHeight}" xmlns="http://www.w3.org/2000/svg">
      <!-- Bottom-right watermark -->
      <text
        x="${x}"
        y="${y}"
        font-family="Arial, sans-serif"
        font-size="${fontSize}"
        font-weight="600"
        fill="white"
        fill-opacity="0.7"
        stroke="black"
        stroke-width="1"
        stroke-opacity="0.3"
      >${text}</text>
      
      <!-- Diagonal tiled watermark (subtle) -->
      <g opacity="0.08">
        ${generateTiledWatermarks(text, fontSize * 1.5, imageWidth, imageHeight)}
      </g>
    </svg>
  `.trim();
}

function generateTiledWatermarks(text: string, fontSize: number, width: number, height: number): string {
  const tiles: string[] = [];
  const tileWidth = width / 3;
  const tileHeight = height / 4;

  for (let col = 0; col < 3; col++) {
    for (let row = 0; row < 4; row++) {
      const x = col * tileWidth + tileWidth / 2;
      const y = row * tileHeight + tileHeight / 2;
      tiles.push(`
        <text
          x="${x}"
          y="${y}"
          font-family="Arial, sans-serif"
          font-size="${fontSize}"
          font-weight="bold"
          fill="white"
          text-anchor="middle"
          transform="rotate(-30, ${x}, ${y})"
        >${text}</text>
      `);
    }
  }

  return tiles.join('');
}

/**
 * Remove watermark region from an image (for paid users upgrading).
 * Simply re-processes without watermark — requires original prompt to regenerate.
 * In practice, store original buffer before watermarking.
 */
export async function resizeImage(
  imageBuffer: Buffer,
  width: number,
  height: number
): Promise<Buffer> {
  return sharp(imageBuffer)
    .resize(width, height, { fit: 'inside', withoutEnlargement: true })
    .png()
    .toBuffer();
}
