import type { MediaItem } from '../types';

export const SAMPLE_LIBRARY: MediaItem[] = [
  {
    id: 'demo-big-buck-bunny',
    title: 'Big Buck Bunny',
    subtitle: 'Open Movie • Blender Foundation',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    kind: 'video',
    duration: 596,
    addedAt: Date.now() - 86400_000 * 2,
    accentHue: 28,
    chapters: [
      { id: 'c1', title: 'Morning in the Forest', time: 0 },
      { id: 'c2', title: 'The Troublemakers', time: 118 },
      { id: 'c3', title: 'Setting the Traps', time: 285 },
      { id: 'c4', title: 'Final Showdown', time: 460 },
    ],
    sampleCues: [
      { id: 1, start: 2, end: 6, text: 'Welcome to VLC Plus — drag and drop any local video or .srt/.vtt subtitle file.' },
      { id: 2, start: 7, end: 12, text: 'Use G / H to fine-tune subtitle sync in real time, or press Ctrl+F to search cues.' },
      { id: 3, start: 14, end: 19, text: 'Press B anytime to drop a bookmark directly onto the scrub bar.' },
      { id: 4, start: 22, end: 27, text: 'Press P to toggle Mini-Player / Picture-in-Picture mode.' },
      { id: 5, start: 30, end: 36, text: 'Your playback position is saved automatically so you can resume right where you left off.' },
    ],
  },
  {
    id: 'demo-elephants-dream',
    title: 'Elephants Dream',
    subtitle: 'Open Movie • Short Sci-Fi',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    kind: 'video',
    duration: 653,
    addedAt: Date.now() - 86400_000 * 4,
    accentHue: 202,
    chapters: [
      { id: 'ed1', title: 'Inside the Machine', time: 0 },
      { id: 'ed2', title: 'The Corridor', time: 165 },
      { id: 'ed3', title: 'The Core Chamber', time: 390 },
    ],
  },
  {
    id: 'demo-sintel',
    title: 'Sintel (Trailer)',
    subtitle: 'Open Movie • Fantasy',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    kind: 'video',
    duration: 888,
    addedAt: Date.now() - 86400_000 * 6,
    accentHue: 12,
    chapters: [
      { id: 'si1', title: 'The Mountain Pass', time: 0 },
      { id: 'si2', title: 'The Market', time: 210 },
      { id: 'si3', title: 'The Cavern', time: 520 },
    ],
  },
];
