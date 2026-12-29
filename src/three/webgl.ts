/**
 * Deteksi dukungan WebGL 2 dan penanganan kehilangan konteks WebGL.
 * Diadaptasi dari references/insect-world/src/three/webgl.ts (MIT License).
 */

export function isWebGL2Available(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2');
    if (!context) return false;
    try {
      context.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // Abaikan jika ekstensi tidak tersedia pada driver ini.
    }
    return true;
  } catch {
    return false;
  }
}

export function bindWebGLContextLoss(
  canvas: HTMLCanvasElement,
  onChange: (lost: boolean) => void,
): () => void {
  const handleLost = (event: Event) => {
    event.preventDefault();
    onChange(true);
  };
  const handleRestored = () => onChange(false);

  canvas.addEventListener('webglcontextlost', handleLost);
  canvas.addEventListener('webglcontextrestored', handleRestored);

  return () => {
    canvas.removeEventListener('webglcontextlost', handleLost);
    canvas.removeEventListener('webglcontextrestored', handleRestored);
  };
}
