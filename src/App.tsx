import { useState, useEffect, useCallback } from 'react';
import { PlayCircle, ClipboardList, Camera } from 'lucide-react';
import {
  DEFAULT_PHOTO_MAP,
  type PhotoMap,
  type PhotoSlotId,
} from './data/tutorialData';
import {
  loadCustomPhotos,
  saveCustomPhoto,
  deleteCustomPhoto,
  clearAllCustomPhotos,
} from './utils/photoStore';
import { VideoTutorialPlayer } from './components/VideoTutorialPlayer';
import { CheatSheet } from './components/CheatSheet';
import { RealGearReference } from './components/RealGearReference';
import { PhotoCustomizerDrawer } from './components/PhotoCustomizerDrawer';

type MobileTabId = 'tutorial' | 'cheat-sheet' | 'real-gear';

export default function App() {
  const [photos, setPhotos] = useState<PhotoMap>(DEFAULT_PHOTO_MAP);
  const [customSlotIds, setCustomSlotIds] = useState<Set<PhotoSlotId>>(new Set());
  const [isPhotoDrawerOpen, setIsPhotoDrawerOpen] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState<MobileTabId>('tutorial');
  const [jumpRequest, setJumpRequest] = useState<{ chapterIndex: number; nonce: number } | null>(
    null
  );

  // Hydrate any locally saved custom photo overrides from IndexedDB on mount
  useEffect(() => {
    let active = true;
    loadCustomPhotos().then((saved) => {
      if (!active) return;
      const keys = Object.keys(saved) as PhotoSlotId[];
      if (keys.length === 0) return;
      setPhotos((prev) => ({ ...prev, ...saved }));
      setCustomSlotIds(new Set(keys));
    });
    return () => {
      active = false;
    };
  }, []);

  // Track active mobile bottom tab smoothly while scrolling
  useEffect(() => {
    const ids: MobileTabId[] = ['tutorial', 'cheat-sheet', 'real-gear'];
    const handleScroll = () => {
      const offset = 160;
      let current: MobileTabId = 'tutorial';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) {
          current = id;
        }
      }
      setActiveMobileTab(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleUploadPhoto = useCallback(async (slotId: PhotoSlotId, dataUrl: string) => {
    await saveCustomPhoto(slotId, dataUrl);
    setPhotos((prev) => ({ ...prev, [slotId]: dataUrl }));
    setCustomSlotIds((prev) => {
      const next = new Set(prev);
      next.add(slotId);
      return next;
    });
  }, []);

  const handleResetSlot = useCallback(async (slotId: PhotoSlotId) => {
    await deleteCustomPhoto(slotId);
    setPhotos((prev) => ({ ...prev, [slotId]: DEFAULT_PHOTO_MAP[slotId] }));
    setCustomSlotIds((prev) => {
      const next = new Set(prev);
      next.delete(slotId);
      return next;
    });
  }, []);

  const handleResetAllPhotos = useCallback(async () => {
    await clearAllCustomPhotos();
    setPhotos(DEFAULT_PHOTO_MAP);
    setCustomSlotIds(new Set());
  }, []);

  const scrollToSection = useCallback((id: MobileTabId) => {
    setActiveMobileTab(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleJumpToChapter = useCallback((chapterIndex: number) => {
    setJumpRequest({ chapterIndex, nonce: Date.now() });
    setActiveMobileTab('tutorial');
    const el = document.getElementById('tutorial');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#18181B] flex flex-col">
      {/* Compact Sticky Top Bar (52px mobile / 64px desktop) */}
      <header className="no-print sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-13 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line display wordmark */}
          <a
            href="#tutorial"
            className="font-display text-base sm:text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0"
          >
            Yuki &amp; Jake
          </a>

          {/* Zone 2: Desktop single-line text links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600"
          >
            <a
              href="#tutorial"
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Animated Guide
            </a>
            <a
              href="#cheat-sheet"
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Cheat Sheet
            </a>
            <a
              href="#real-gear"
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Real Photos
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleJumpToChapter(0)}
              className="min-h-[40px] sm:min-h-[42px] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 cursor-pointer"
            >
              Watch Guide
            </button>
          </div>
        </div>
      </header>

      {/* Main Content — Tighter mobile padding so video stage appears immediately above the fold */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-9 space-y-6 sm:space-y-10">
        {/* Compact Sunlit Intro Header */}
        <div className="no-print flex flex-col md:flex-row md:items-end justify-between gap-2 sm:gap-4">
          <div className="max-w-2xl">
            <p className="text-[11px] sm:text-xs font-medium text-zinc-500">
              Animated Tutorial · Twice Daily (Morning &amp; Evening)
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-zinc-900 mt-0.5 sm:mt-1.5">
              How to Feed Yuki &amp; Jake
            </h1>
          </div>

          <p className="text-xs sm:text-sm text-zinc-600 max-w-md md:text-right leading-relaxed">
            1.5 clear cups dry + 1 red scoop homemade wet food in one bowl. Give Yuki 1 slightly heaping red scoop in a second bowl, and Jake gets the rest.
          </p>
        </div>

        {/* Interactive Animated Video Tutorial */}
        <VideoTutorialPlayer
          photos={photos}
          jumpRequest={jumpRequest}
          onOpenPhotos={() => setIsPhotoDrawerOpen(true)}
        />

        {/* Balanced 2-Column Companion Workspace: Printable Cheat Sheet + Real Photos Reference */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          <div className="lg:col-span-7 flex">
            <div className="w-full">
              <CheatSheet photos={photos} onJumpToChapter={handleJumpToChapter} />
            </div>
          </div>
          <div className="lg:col-span-5 flex">
            <div className="w-full">
              <RealGearReference
                photos={photos}
                onJumpToChapter={handleJumpToChapter}
                onOpenPhotos={() => setIsPhotoDrawerOpen(true)}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Footer with bottom clearance for the mobile tab bar */}
      <footer className="no-print border-t border-zinc-200/80 mt-8 sm:mt-12 pb-20 md:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p className="text-center sm:text-left">
            Yuki &amp; Jake’s Mealtime Guide · Twice daily, morning &amp; evening
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsPhotoDrawerOpen(true)}
              className="min-h-[44px] px-2 hover:text-zinc-900 transition-colors cursor-pointer"
            >
              Manage Reference Photos
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Thumb Navigation Bar (md:hidden) */}
      <nav
        aria-label="Mobile navigation"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-zinc-200 pb-safe"
      >
        <div className="grid grid-cols-3 h-15 items-center max-w-md mx-auto px-2">
          <button
            type="button"
            onClick={() => scrollToSection('tutorial')}
            className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors cursor-pointer ${
              activeMobileTab === 'tutorial' ? 'text-red-600' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <PlayCircle className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-semibold tracking-tight mt-0.5">Animated Guide</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('cheat-sheet')}
            className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors cursor-pointer ${
              activeMobileTab === 'cheat-sheet' ? 'text-red-600' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <ClipboardList className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-semibold tracking-tight mt-0.5">Cheat Sheet</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('real-gear')}
            className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors cursor-pointer ${
              activeMobileTab === 'real-gear' ? 'text-red-600' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <Camera className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-semibold tracking-tight mt-0.5">Real Photos</span>
          </button>
        </div>
      </nav>

      {/* On-Demand Photo Customizer (Bottom Sheet on Mobile, Side Drawer on Desktop) */}
      <PhotoCustomizerDrawer
        isOpen={isPhotoDrawerOpen}
        photos={photos}
        customSlotIds={customSlotIds}
        onClose={() => setIsPhotoDrawerOpen(false)}
        onUploadPhoto={handleUploadPhoto}
        onResetSlot={handleResetSlot}
        onResetAll={handleResetAllPhotos}
      />
    </div>
  );
}
