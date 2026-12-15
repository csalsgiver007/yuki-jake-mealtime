export interface VideoChapterTiming {
  id: string;
  start: number;
  duration: number;
}

export const EMBEDDED_VIDEO_SRC = '/assets/yuki-jake-feeding-guide.mp4';
export const EMBEDDED_VIDEO_POSTER = '/assets/yuki-jake-poster.jpg';
export const EMBEDDED_VIDEO_TOTAL_DURATION = 84.59;

export const VIDEO_CHAPTER_TIMINGS: VideoChapterTiming[] = [
  { id: 'meet-dogs', start: 0, duration: 15.57 },
  { id: 'dry-food', start: 15.57, duration: 16.2 },
  { id: 'wet-food', start: 31.77, duration: 14.44 },
  { id: 'mix-thoroughly', start: 46.21, duration: 11.48 },
  { id: 'portion-yuki', start: 57.69, duration: 13.167 },
  { id: 'serve-jake', start: 70.857, duration: 13.733 },
];

export function getChapterIndexAtTime(currentTime: number): number {
  let idx = 0;
  for (let i = 0; i < VIDEO_CHAPTER_TIMINGS.length; i++) {
    if (currentTime >= VIDEO_CHAPTER_TIMINGS[i].start - 0.05) {
      idx = i;
    }
  }
  return idx;
}
