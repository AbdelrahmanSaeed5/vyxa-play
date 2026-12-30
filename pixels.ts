export function load(src) {
  return new Promise<Uint8ClampedArray>((resolve, reject) => {
    const im = new Image();
    im.onerror = reject;
    im.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const ctx = canvas.getContext("2d"),
        s = Math.min(im.width, im.height);
      ctx.fillRect(0, 0, 256, 256);
      ctx.drawImage(
        im,
        (im.width - s) / 2,
        (im.height - s) / 2,
        s,
        s,
        0,
        0,
        256,
        256,
      );
      resolve(ctx.getImageData(0, 0, 256, 256).data);
    };
    im.src = src;
  });
}

// The picture picked (or uploaded) on the home page becomes the source
// image for every game. It is stored only in this browser: either a
// bundled picture path or a downscaled data URL of the user's upload.
const PICTURE_KEY = "vx-picture";
export function savedPicture() {
  try {
    const value = localStorage.getItem(PICTURE_KEY) || "";
    return value.startsWith("/") || value.startsWith("data:image/") ? value : "";
  } catch {
    return "";
  }
}
export function savePicture(value) {
  try {
    if (value) localStorage.setItem(PICTURE_KEY, value);
    else localStorage.removeItem(PICTURE_KEY);
    return true;
  } catch {
    return false;
  }
}
export const loadSource = () =>
  load(savedPicture() || "/hero.webp").catch(() => load("/hero.webp"));
