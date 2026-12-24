export type PhoneImageBounds = [number, number, number, number, number, number];

/** Measure plain, near-white or transparent margins; never alter image bytes. */
export function phoneImageBounds(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  sourceWidth = width,
  sourceHeight = height,
): PhoneImageBounds | null {
  if (
    ![width, height, sourceWidth, sourceHeight].every(
      (value) => Number.isSafeInteger(value) && value > 0,
    ) ||
    pixels.length !== width * height * 4
  )
    return null;

  const corners = [0, width - 1, (height - 1) * width, width * height - 1].map(
    (position) => Array.from(pixels.subarray(position * 4, position * 4 + 4)),
  );
  const transparent = corners.every((pixel) => pixel[3] <= 20);
  const white = corners.every(
    (pixel) =>
      pixel[3] >= 235 &&
      Math.min(...pixel.slice(0, 3)) > 220 &&
      Math.max(...pixel.slice(0, 3)) - Math.min(...pixel.slice(0, 3)) < 18,
  );
  if (!transparent && !white) return null;
  const background = [0, 1, 2].map((channel) =>
    Math.round(corners.reduce((sum, pixel) => sum + pixel[channel], 0) / 4),
  );
  // A varying backdrop is not an empty margin we can confidently remove.
  if (
    !transparent &&
    corners.some((pixel) =>
      background.some(
        (value, channel) => Math.abs(value - pixel[channel]) > 22,
      ),
    )
  )
    return null;

  let left = width,
    top = height,
    right = -1,
    bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * 4;
      if (pixels[offset + 3] <= 20) continue;
      if (
        !transparent &&
        Math.max(
          Math.abs(pixels[offset] - background[0]),
          Math.abs(pixels[offset + 1] - background[1]),
          Math.abs(pixels[offset + 2] - background[2]),
        ) <= 22
      )
        continue;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < left || bottom < top || right - left < 8 || bottom - top < 8)
    return null;

  // Keep antialiasing and shadows. Convert the small sampling canvas back to
  // decoded-image coordinates, so the same CSS works at every display size.
  left = Math.max(0, left - 3);
  top = Math.max(0, top - 3);
  right = Math.min(width - 1, right + 3);
  bottom = Math.min(height - 1, bottom + 3);
  const x = Math.floor((left * sourceWidth) / width);
  const y = Math.floor((top * sourceHeight) / height);
  const edgeX = Math.min(
    sourceWidth,
    Math.ceil(((right + 1) * sourceWidth) / width),
  );
  const edgeY = Math.min(
    sourceHeight,
    Math.ceil(((bottom + 1) * sourceHeight) / height),
  );
  if (x === 0 && y === 0 && edgeX === sourceWidth && edgeY === sourceHeight)
    return null;
  return [x, y, edgeX - x, edgeY - y, sourceWidth, sourceHeight];
}

const measurements = new Map<string, PhoneImageBounds | null>();
export function cachedPhoneImageBounds(src: string) {
  return measurements.get(src);
}

/** Use the already-decoded photo: no new network request or server/DB work. */
export function measurePhoneImage(image: HTMLImageElement, src: string) {
  if (measurements.has(src)) return measurements.get(src) ?? null;
  let bounds: PhoneImageBounds | null = null;
  try {
    if (!image.naturalWidth || !image.naturalHeight) return null;
    const scale = Math.min(
      1,
      512 / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const canvas = image.ownerDocument.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (context) {
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      bounds = phoneImageBounds(
        context.getImageData(0, 0, canvas.width, canvas.height).data,
        canvas.width,
        canvas.height,
        image.naturalWidth,
        image.naturalHeight,
      );
    }
  } catch {
    // Cross-origin restrictions, unsupported canvas or decoding problems must
    // not hide the product or clip it using guessed measurements.
  }
  if (measurements.size >= 250)
    measurements.delete(measurements.keys().next().value!);
  measurements.set(src, bounds);
  return bounds;
}
