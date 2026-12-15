import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Subtitles,
  Maximize2,
  Minimize2,
  Download,
  PauseCircle,
  ImagePlus,
} from 'lucide-react';
import { TUTORIAL_CHAPTERS, type PhotoMap } from '../data/tutorialData';
import {
  EMBEDDED_VIDEO_POSTER,
  EMBEDDED_VIDEO_SRC,
  EMBEDDED_VIDEO_TOTAL_DURATION,
  VIDEO_CHAPTER_TIMINGS,
  getChapterIndexAtTime,
} from '../data/videoManifest';

interface VideoTutorialPlayerProps {
  photos: PhotoMap;
  jumpRequest: { chapterIndex: number; nonce: number } | null;
  onOpenPhotos: () => void;
}

const SPEEDS = [0.75, 1, 1.25] as const;

function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getActiveCaption(chapterIndex: number, chapterProgress: number): string {
  const chapter = TUTORIAL_CHAPTERS[chapterIndex];
  if (!chapter) return '';
  let current = chapter.captionChunks[0]?.text ?? '';
  for (const chunk of chapter.captionChunks) {
    if (chapterProgress >= chunk.startRatio) {
      current = chunk.text;
    }
  }
  return current;
}

export function VideoTutorialPlayer({
  jumpRequest,
  onOpenPhotos,
}: VideoTutorialPlayerProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(EMBEDDED_VIDEO_TOTAL_DURATION);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [playbackRate, setPlaybackRate] = useState<(typeof SPEEDS)[number]>(1);
  const [autoPauseSteps, setAutoPauseSteps] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isExpandedFullscreen, setIsExpandedFullscreen] = useState(false);

  const isFullscreen = isNativeFullscreen || isExpandedFullscreen;

  const videoStageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const autoPausedChapterRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const swipedRef = useRef(false);

  const activeIndex = getChapterIndexAtTime(currentTime);
  const activeChapter = TUTORIAL_CHAPTERS[activeIndex] ?? TUTORIAL_CHAPTERS[0];
  const activeTiming = VIDEO_CHAPTER_TIMINGS[activeIndex] ?? VIDEO_CHAPTER_TIMINGS[0];
  const chapterElapsed = Math.max(0, currentTime - activeTiming.start);
  const chapterProgress = Math.min(1, Math.max(0, chapterElapsed / activeTiming.duration));
  const activeCaption = getActiveCaption(activeIndex, chapterProgress);

  // Sync playbackRate & mute state to native <video>
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = playbackRate;
    video.muted = isMuted;
  }, [playbackRate, isMuted]);

  // Sync native fullscreen state across standard & WebKit browsers
  useEffect(() => {
    const onFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const active = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
      setIsNativeFullscreen(active);
      if (!active) {
        setIsExpandedFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  // Lock body scroll & support Escape key when using viewport fullscreen fallback
  useEffect(() => {
    if (!isExpandedFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsExpandedFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isExpandedFullscreen]);

  const jumpToChapter = useCallback((idx: number, autoPlay = true) => {
    const video = videoRef.current;
    const clamped = Math.max(0, Math.min(VIDEO_CHAPTER_TIMINGS.length - 1, idx));
    const targetStart = VIDEO_CHAPTER_TIMINGS[clamped].start;
    autoPausedChapterRef.current = null;
    setHasStarted(true);
    setCurrentTime(targetStart);
    if (video) {
      video.currentTime = targetStart;
      if (autoPlay) {
        video.play().catch(() => {
          // Browser may require direct tap if triggered programmatically
        });
      }
    }
  }, []);

  // Listen to external jump requests (Cheat Sheet buttons, Real Photos cards, Top Bar CTA)
  useEffect(() => {
    if (!jumpRequest) return;
    jumpToChapter(jumpRequest.chapterIndex, true);
  }, [jumpRequest, jumpToChapter]);

  const handleTogglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setHasStarted(true);
    autoPausedChapterRef.current = null;

    if (video.paused || video.ended) {
      if (video.ended || video.currentTime >= totalDuration - 0.15) {
        video.currentTime = 0;
        setCurrentTime(0);
      }
      video.play().catch(() => {
        // Ignore play interruption
      });
    } else {
      video.pause();
    }
  }, [totalDuration]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const t = video.currentTime;
    setCurrentTime(t);

    if (autoPauseSteps && !video.paused) {
      const idx = getChapterIndexAtTime(t);
      const timing = VIDEO_CHAPTER_TIMINGS[idx];
      const endOfChapter = timing.start + timing.duration;
      if (
        idx < VIDEO_CHAPTER_TIMINGS.length - 1 &&
        t >= endOfChapter - 0.14 &&
        autoPausedChapterRef.current !== idx
      ) {
        autoPausedChapterRef.current = idx;
        video.pause();
        video.currentTime = VIDEO_CHAPTER_TIMINGS[idx + 1].start;
        setCurrentTime(VIDEO_CHAPTER_TIMINGS[idx + 1].start);
      }
    }
  };

  const handleScrub = (targetSeconds: number) => {
    const video = videoRef.current;
    const clamped = Math.max(0, Math.min(totalDuration, targetSeconds));
    autoPausedChapterRef.current = null;
    setHasStarted(true);
    setCurrentTime(clamped);
    if (video) {
      video.currentTime = clamped;
    }
  };

  const handleCycleSpeed = () => {
    const idx = SPEEDS.indexOf(playbackRate);
    setPlaybackRate(SPEEDS[(idx + 1) % SPEEDS.length]);
  };

  const handleToggleFullscreen = async () => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const stageEl = videoStageRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
      | null;
    const video = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;

    if (isExpandedFullscreen) {
      setIsExpandedFullscreen(false);
      return;
    }

    if (document.fullscreenElement || doc.webkitFullscreenElement) {
      try {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } catch {
        setIsNativeFullscreen(false);
      }
      return;
    }

    // Prefer native video container fullscreen (preserves captions & chapter controls)
    try {
      if (stageEl?.requestFullscreen) {
        await stageEl.requestFullscreen();
        return;
      }
      if (stageEl?.webkitRequestFullscreen) {
        await stageEl.webkitRequestFullscreen();
        return;
      }
    } catch {
      // Fall through to iOS native video fullscreen or viewport fullscreen fallback
    }

    // iOS Safari native fullscreen player
    if (video?.webkitEnterFullscreen) {
      try {
        video.webkitEnterFullscreen();
        return;
      } catch {
        // Fall through to viewport fullscreen
      }
    }

    // Guaranteed edge-to-edge viewport fullscreen fallback (works in restricted iframes too)
    setIsExpandedFullscreen(true);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    swipedRef.current = false;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      swipedRef.current = true;
      if (dx < 0) {
        jumpToChapter(Math.min(TUTORIAL_CHAPTERS.length - 1, activeIndex + 1), isPlaying);
      } else {
        jumpToChapter(Math.max(0, activeIndex - 1), isPlaying);
      }
    }
  };

  return (
    <section id="tutorial" aria-label="Interactive Mealtime Video Tutorial" className="scroll-mt-16 sm:scroll-mt-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        {/* LEFT / PRIMARY ZONE: Single Embedded MP4 Video + Ergonomic Controls */}
        <div className="lg:col-span-8 flex flex-col">
          <div className="flex flex-col">
            <div
              ref={videoStageRef}
              onTouchStart={hasStarted ? handleTouchStart : undefined}
              onTouchEnd={hasStarted ? handleTouchEnd : undefined}
              className={
                isExpandedFullscreen
                  ? 'fixed inset-0 z-50 bg-black flex flex-col items-center justify-center select-none'
                  : isNativeFullscreen
                    ? 'relative w-full h-full bg-black flex flex-col items-center justify-center select-none'
                    : 'relative w-full aspect-video rounded-2xl overflow-hidden bg-[#FFF9EC] shadow-md border border-zinc-200 select-none'
              }
            >
              {/* Single Embedded H.264/AAC MP4 Video (100% locked audio + animation!) */}
              <video
                ref={videoRef}
                src={EMBEDDED_VIDEO_SRC}
                poster={EMBEDDED_VIDEO_POSTER}
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => {
                  const dur = e.currentTarget.duration;
                  if (Number.isFinite(dur) && dur > 5) {
                    setTotalDuration(dur);
                  }
                }}
                onTimeUpdate={handleTimeUpdate}
                onPlay={() => {
                  setIsPlaying(true);
                  setHasStarted(true);
                }}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                className={
                  isFullscreen
                    ? 'w-full h-full object-contain block'
                    : 'w-full h-full object-cover block'
                }
              />

              {/* Quick Corner Fullscreen / Exit Fullscreen Button on Video Stage */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleFullscreen();
                }}
                aria-label={isFullscreen ? 'Exit fullscreen video' : 'Watch video fullscreen'}
                title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen video'}
                className="absolute top-3 right-3 z-30 min-h-[40px] min-w-[40px] px-2.5 rounded-xl bg-zinc-950/68 hover:bg-zinc-950/88 active:scale-95 text-white backdrop-blur-xs border border-white/20 flex items-center justify-center gap-1.5 text-xs font-semibold shadow-md transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Exit Fullscreen</span>
                  </>
                ) : (
                  <Maximize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
              </button>

              {/* Overlay Subtitles (Desktop/Tablet normally, and ALL viewports when Fullscreen) */}
              {showCaptions && hasStarted && (
                <div
                  aria-live="polite"
                  className={`${
                    isFullscreen ? 'flex bottom-20 sm:bottom-22' : 'hidden sm:flex bottom-3'
                  } absolute left-4 right-4 z-20 justify-center pointer-events-none`}
                >
                  <p className="max-w-2xl text-center bg-zinc-950/86 backdrop-blur-sm text-white text-xs sm:text-sm md:text-[15px] leading-snug font-medium px-4 py-2 rounded-xl border border-white/15 shadow-lg">
                    {activeCaption}
                  </p>
                </div>
              )}

              {/* Tap-to-Play/Pause Stage Overlay once started */}
              {hasStarted && (
                <button
                  type="button"
                  onClick={() => {
                    if (swipedRef.current) {
                      swipedRef.current = false;
                      return;
                    }
                    handleTogglePlay();
                  }}
                  aria-label={isPlaying ? 'Pause animated guide' : 'Play animated guide'}
                  className="absolute inset-0 z-10 cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-red-500"
                >
                  {!isPlaying && (
                    <span className="w-16 h-16 rounded-full bg-zinc-950/70 backdrop-blur-xs text-white flex items-center justify-center shadow-xl border border-white/25 transition-transform hover:scale-105">
                      <Play className="w-7 h-7 fill-current ml-1" aria-hidden="true" />
                    </span>
                  )}
                </button>
              )}

              {/* Fullscreen Bottom Control Dock */}
              {isFullscreen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-black/90 via-black/70 to-transparent px-4 pt-6 pb-4 pb-safe"
                >
                  <div className="max-w-4xl mx-auto flex flex-col gap-2">
                    {/* Chapter Scrubber */}
                    <div className="flex items-center gap-1.5">
                      {TUTORIAL_CHAPTERS.map((chap, idx) => {
                        const timing = VIDEO_CHAPTER_TIMINGS[idx];
                        const widthPct = (timing.duration / totalDuration) * 100;
                        const fillPct =
                          idx < activeIndex
                            ? 100
                            : idx > activeIndex
                              ? 0
                              : Math.min(100, Math.max(0, chapterProgress * 100));
                        return (
                          <button
                            key={chap.id}
                            type="button"
                            onClick={() => jumpToChapter(idx, true)}
                            aria-label={`Jump to step ${chap.index}: ${chap.title}`}
                            style={{ width: `${widthPct}%` }}
                            className="h-5 flex items-center cursor-pointer"
                          >
                            <span className="w-full h-1.5 rounded-full bg-white/30 overflow-hidden block">
                              <span
                                className="block h-full bg-red-500 rounded-full origin-left"
                                style={{ transform: `scaleX(${fillPct / 100})` }}
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Controls Row */}
                    <div className="flex items-center justify-between gap-2 text-white">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleTogglePlay}
                          aria-label={isPlaying ? 'Pause' : 'Play'}
                          className="min-h-[40px] px-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          {isPlaying ? (
                            <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                          ) : (
                            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                          )}
                          <span>{isPlaying ? 'Pause' : 'Play'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => jumpToChapter(Math.max(0, activeIndex - 1), isPlaying)}
                          disabled={activeIndex === 0 && chapterElapsed < 0.5}
                          aria-label="Previous step"
                          className="min-h-[40px] min-w-[40px] rounded-xl bg-white/12 hover:bg-white/22 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                        >
                          <SkipBack className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => jumpToChapter(Math.min(TUTORIAL_CHAPTERS.length - 1, activeIndex + 1), isPlaying)}
                          disabled={activeIndex === TUTORIAL_CHAPTERS.length - 1}
                          aria-label="Next step"
                          className="min-h-[40px] min-w-[40px] rounded-xl bg-white/12 hover:bg-white/22 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                        >
                          <SkipForward className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span className="hidden sm:inline font-mono text-xs text-white/80 ml-1 tabular-nums">
                          {formatTime(currentTime)} / {formatTime(totalDuration)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setIsMuted((m) => !m)}
                          aria-label={isMuted ? 'Unmute' : 'Mute'}
                          className="min-h-[40px] min-w-[40px] rounded-xl bg-white/12 hover:bg-white/22 flex items-center justify-center cursor-pointer"
                        >
                          {!isMuted ? (
                            <Volume2 className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <VolumeX className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowCaptions((c) => !c)}
                          aria-label="Toggle captions"
                          className={`min-h-[40px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                            showCaptions ? 'bg-white text-zinc-900' : 'bg-white/12 text-white hover:bg-white/22'
                          }`}
                        >
                          <Subtitles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>CC</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCycleSpeed}
                          aria-label={`Playback speed ${playbackRate}x`}
                          className="min-h-[40px] px-2.5 rounded-xl bg-white/12 hover:bg-white/22 text-xs font-mono font-semibold tabular-nums cursor-pointer"
                        >
                          {playbackRate}×
                        </button>
                        <button
                          type="button"
                          onClick={handleToggleFullscreen}
                          aria-label="Exit fullscreen"
                          className="min-h-[40px] min-w-[40px] rounded-xl bg-white/18 hover:bg-white/28 flex items-center justify-center cursor-pointer"
                        >
                          <Minimize2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Opening Play Slate (before first Play) */}
              {!hasStarted && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-zinc-950/48 backdrop-blur-[1.5px] p-4 text-center">
                  <h2 className="font-display text-lg sm:text-2xl md:text-3xl font-bold text-white tracking-tight drop-shadow-sm">
                    Yuki &amp; Jake’s Animated Feeding Guide
                  </h2>
                  <p className="hidden sm:block mt-1.5 text-xs sm:text-sm text-zinc-100 max-w-md drop-shadow-xs">
                    All 6 steps with embedded voiceover &amp; sound effects in one smooth video.
                  </p>

                  <div className="mt-3 sm:mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      className="inline-flex items-center gap-2.5 min-h-[46px] sm:min-h-[50px] px-6 sm:px-7 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white font-display font-bold text-sm sm:text-base shadow-xl transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" aria-hidden="true" />
                      <span>Play Animated Guide</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Dedicated Unobstructed Mobile Caption Bar (below the 16:9 video on phones) */}
            {showCaptions && hasStarted && (
              <div
                aria-live="polite"
                className="sm:hidden mt-2 rounded-xl bg-zinc-900 text-white px-3.5 py-2.5 text-xs leading-relaxed font-medium text-center shadow-xs"
              >
                {activeCaption}
              </div>
            )}
          </div>

          {/* Video Transport Controls */}
          <div className="mt-2.5 sm:mt-3 bg-white border border-zinc-200 rounded-2xl p-3.5 sm:p-4 shadow-xs">
            {/* Segmented 6-Chapter Timeline Scrubber */}
            <div className="mb-2.5 sm:mb-3">
              <div className="flex items-center justify-between text-xs text-zinc-500 font-mono tabular-nums mb-1.5 sm:mb-2">
                <span>
                  {formatTime(currentTime)} / {formatTime(totalDuration)}
                </span>
                <span className="font-sans text-zinc-700 font-medium truncate max-w-[62%]">
                  0{activeChapter.index}. {activeChapter.title}
                </span>
              </div>

              <div className="relative flex items-center gap-1.5 sm:gap-1 h-9 sm:h-7">
                {TUTORIAL_CHAPTERS.map((chap, idx) => {
                  const timing = VIDEO_CHAPTER_TIMINGS[idx];
                  const widthPct = (timing.duration / totalDuration) * 100;
                  const fillPct =
                    idx < activeIndex
                      ? 100
                      : idx > activeIndex
                        ? 0
                        : Math.min(100, Math.max(0, chapterProgress * 100));

                  return (
                    <button
                      key={chap.id}
                      type="button"
                      onClick={() => jumpToChapter(idx, true)}
                      title={`0${chap.index}. ${chap.title}`}
                      aria-label={`Jump to step ${chap.index}: ${chap.title}`}
                      style={{ width: `${widthPct}%` }}
                      className="group relative h-full flex items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-red-600 rounded"
                    >
                      <span className="w-full h-2.5 sm:h-2 group-hover:h-2.5 transition-all rounded-full bg-zinc-200 overflow-hidden block">
                        <span
                          className="block h-full bg-red-600 rounded-full transition-transform duration-75 origin-left"
                          style={{ transform: `scaleX(${fillPct / 100})` }}
                        />
                      </span>
                    </button>
                  );
                })}

                <input
                  type="range"
                  min={0}
                  max={totalDuration}
                  step={0.1}
                  value={currentTime}
                  onChange={(e) => handleScrub(Number(e.target.value))}
                  aria-label="Scrub video timeline"
                  className="sr-only"
                />
              </div>
            </div>

            {/* Transport Buttons Row — Thumb-friendly 2-row stack on mobile, single row on sm+ */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 pt-2 border-t border-zinc-100">
              {/* Row 1 (Mobile) / Left (Desktop): Primary Playback Controls */}
              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'Pause tutorial' : 'Play tutorial'}
                  className="flex-1 sm:flex-none min-h-[46px] sm:min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => jumpToChapter(Math.max(0, activeIndex - 1), isPlaying)}
                  disabled={activeIndex === 0 && chapterElapsed < 0.5}
                  aria-label="Previous step"
                  className="min-h-[46px] min-w-[46px] sm:min-h-[44px] sm:min-w-[44px] rounded-xl border border-zinc-200 hover:bg-zinc-50 active:bg-zinc-100 disabled:opacity-40 text-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => jumpToChapter(Math.min(TUTORIAL_CHAPTERS.length - 1, activeIndex + 1), isPlaying)}
                  disabled={activeIndex === TUTORIAL_CHAPTERS.length - 1}
                  aria-label="Next step"
                  className="min-h-[46px] min-w-[46px] sm:min-h-[44px] sm:min-w-[44px] rounded-xl border border-zinc-200 hover:bg-zinc-50 active:bg-zinc-100 disabled:opacity-40 text-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => jumpToChapter(0, true)}
                  aria-label="Replay from start"
                  className="min-h-[46px] min-w-[46px] sm:min-h-[44px] sm:min-w-[44px] rounded-xl border border-zinc-200 hover:bg-zinc-50 active:bg-zinc-100 text-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Row 2 (Mobile) / Right (Desktop): Sound, Captions, Speed, Save MP4, Fullscreen */}
              <div className="grid grid-cols-5 sm:flex sm:flex-wrap items-center gap-1.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  aria-pressed={!isMuted}
                  className={`min-h-[44px] px-1.5 sm:px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    !isMuted
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'
                  }`}
                >
                  {!isMuted ? (
                    <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">{!isMuted ? 'Sound On' : 'Muted'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCaptions((c) => !c)}
                  aria-pressed={showCaptions}
                  aria-label="Toggle captions"
                  className={`min-h-[44px] px-1.5 sm:px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showCaptions
                      ? 'bg-zinc-100 text-zinc-900 border-zinc-300'
                      : 'bg-white text-zinc-500 border-zinc-200 hover:bg-zinc-50'
                  }`}
                >
                  <Subtitles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>CC</span>
                </button>

                <button
                  type="button"
                  onClick={handleCycleSpeed}
                  aria-label={`Playback speed ${playbackRate}x`}
                  className="min-h-[44px] px-1.5 sm:px-3 py-2 rounded-xl text-xs font-mono font-medium bg-white text-zinc-700 border border-zinc-200 hover:bg-zinc-50 transition-colors tabular-nums whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {playbackRate}×
                </button>

                <a
                  href={EMBEDDED_VIDEO_SRC}
                  download="Yuki-and-Jake-Feeding-Guide.mp4"
                  aria-label="Save MP4 video file"
                  className="min-h-[44px] px-1.5 sm:px-3 py-2 rounded-xl text-xs font-medium bg-white text-zinc-700 border border-zinc-200 hover:bg-zinc-50 flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>MP4</span>
                </a>

                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  aria-label={isFullscreen ? 'Exit fullscreen video' : 'Watch video fullscreen'}
                  className="min-h-[44px] px-1.5 sm:px-3 py-2 rounded-xl text-xs font-medium border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="hidden sm:inline">Exit</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="hidden sm:inline">Fullscreen</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT / CONTROL & CHAPTER DECK */}
        <aside className="lg:col-span-4 bg-white border border-zinc-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
              <div>
                <h2 className="font-display text-lg font-bold text-zinc-900">Tutorial Chapters</h2>
                <p className="text-xs text-zinc-500">Tap any step to jump straight to it</p>
              </div>
              <button
                type="button"
                onClick={onOpenPhotos}
                className="min-h-[44px] px-3 py-1.5 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-xs font-medium text-zinc-700 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                <span>Real Photos</span>
              </button>
            </div>

            {/* 6-Chapter Storyboard List */}
            <ol className="mt-3 divide-y divide-zinc-100">
              {TUTORIAL_CHAPTERS.map((chap, idx) => {
                const isActive = idx === activeIndex;
                const isDone = idx < activeIndex;
                return (
                  <li key={chap.id}>
                    <button
                      type="button"
                      onClick={() => jumpToChapter(idx, true)}
                      aria-current={isActive ? 'step' : undefined}
                      className={`w-full text-left py-3 px-3 rounded-xl transition-colors flex items-start gap-3 min-h-[58px] cursor-pointer ${
                        isActive ? 'bg-red-50/75 text-zinc-950' : 'hover:bg-zinc-50 text-zinc-700'
                      }`}
                    >
                      <span
                        className={`font-mono text-xs font-semibold mt-0.5 tabular-nums shrink-0 ${
                          isActive
                            ? 'text-red-600'
                            : isDone
                              ? 'text-emerald-700'
                              : 'text-zinc-400'
                        }`}
                      >
                        0{chap.index}.
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-zinc-900 truncate">
                            {chap.title}
                          </span>
                          <span className="font-mono text-[11px] text-zinc-500 tabular-nums shrink-0">
                            {chap.measurement}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 mt-0.5 leading-snug">
                          {chap.kitchenTip}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Kitchen Auto-Pause Pacing Toggle */}
          <div className="mt-4 pt-4 border-t border-zinc-100 flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <PauseCircle className="w-4 h-4 text-zinc-500 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-zinc-900">Pause after each step</p>
                <p className="text-xs text-zinc-500">Handy when scooping live in the kitchen</p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoPauseSteps}
              onClick={() => setAutoPauseSteps((v) => !v)}
              aria-label="Pause automatically after each tutorial step"
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 cursor-pointer ${
                autoPauseSteps ? 'bg-red-600' : 'bg-zinc-200'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                  autoPauseSteps ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
