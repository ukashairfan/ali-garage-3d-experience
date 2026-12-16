// Frames for the scroll tour, sorted in playback order. Dark frames between scenes were removed,
// so each frame carries its own moment (in seconds) of the original video.
const modules = import.meta.glob<string>("../assets/frames/*.asset.json", {
  eager: true,
  import: "url",
});

const FRAMES_PER_SECOND = 12;

export type Frame = { url: string; time: number };

export const frames: Frame[] = Object.keys(modules)
  .sort()
  .flatMap((key) => {
    const url = modules[key];
    const number = Number(/f_(\d+)\.webp/.exec(key)?.[1]);
    if (typeof url !== "string" || !Number.isFinite(number)) return [];
    return [{ url, time: (number - 1) / FRAMES_PER_SECOND }];
  });

/** URL of the frame closest to a moment (in seconds) of the original video. */
export function frameAt(seconds: number): string {
  let best = frames[0];
  for (const frame of frames) {
    if (best && Math.abs(frame.time - seconds) < Math.abs(best.time - seconds)) best = frame;
  }
  return best?.url ?? "";
}

/** Moment of the video shown at a (fractional) position in the frame list. */
export function timeAtPosition(position: number): number {
  const base = Math.floor(position);
  const a = frames[base]?.time ?? 0;
  const b = frames[base + 1]?.time ?? a;
  return a + (b - a) * (position - base);
}
