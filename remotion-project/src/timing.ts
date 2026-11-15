export const INTRO_FRAMES = 24;       // cartoon appears alone first (0.8s)
export const VOICE_DELAY_FRAMES = 20; // voice starts after the letters appear

export const sceneExtras = (scene: any) => {
  const intro = scene && (scene.image_file || scene.character) ? INTRO_FRAMES : 0;
  const voice = scene && scene.audio_file ? VOICE_DELAY_FRAMES : 0;
  return { intro, voice, total: intro + voice };
};

export const sceneFrames = (scene: any, fallback: number): number =>
  ((scene && scene.duration_frames) || fallback) + sceneExtras(scene).total;