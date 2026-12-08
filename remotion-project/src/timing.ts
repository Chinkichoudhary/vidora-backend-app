export const INTRO_FRAMES = 24;       // cartoon appears alone first (0.8s)
export const VOICE_DELAY_FRAMES = 20; // voice starts after the letters appear

export const sceneExtras = (scene: any) => {
  const intro = scene && (scene.image_file || scene.character) ? INTRO_FRAMES : 0;
  const voice = scene && scene.audio_file ? VOICE_DELAY_FRAMES : 0;
  return { intro, voice, total: intro + voice };
};

export const sceneFrames = (scene: any, fallback: number): number =>
  ((scene && scene.duration_frames) || fallback) + sceneExtras(scene).total;

// How much of the left / right edge a picture or character occupies,
// so the slide's text can stay out of its way.
const EDGE = 40;       // same side margin used by SceneOverlay
const GAP = 28;        // breathing room between picture and text
const FRAME_EXTRA = 30; // card padding, border and tilt around the picture

export const reservedSides = (scene: any, width: number) => {
  let left = 0;
  let right = 0;
  const add = (pos: string, w: number) => {
    const need = w + FRAME_EXTRA + EDGE + GAP;
    if (pos === "left" || pos === "bottom-left") left = Math.max(left, need);
    else right = Math.max(right, need);
  };
  if (scene && scene.image_file) {
    add(scene.image_pos || "top-right", ((scene.image_size || 26) / 100) * width);
  }
  if (scene && scene.character) {
    add(scene.char_pos || "bottom-right", ((scene.char_size || 18) / 100) * width);
  }
  return { left, right };
};

// ---------- captions ----------
export const CAPTION_RESERVE = 112; // pixels kept free at the bottom when a caption shows

export const hasCaption = (scene: any): boolean =>
  !!(scene && scene.show_caption === true && String(scene.caption || "").trim());

export const captionReserve = (scene: any): number => (hasCaption(scene) ? CAPTION_RESERVE : 0);

// Split text into short groups of words (breaks early at sentence ends)
export const captionChunks = (text: string, maxWords = 8): string[] => {
  const words = String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const out: string[] = [];
  let cur: string[] = [];
  for (const w of words) {
    cur.push(w);
    const endsSentence = /[.!?;:]$/.test(w);
    if (cur.length >= maxWords || (endsSentence && cur.length >= 4)) {
      out.push(cur.join(" "));
      cur = [];
    }
  }
  if (cur.length) out.push(cur.join(" "));
  return out;
};