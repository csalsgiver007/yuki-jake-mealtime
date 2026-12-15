import { Printer, Play, Sun, Moon } from 'lucide-react';
import type { PhotoMap } from '../data/tutorialData';
import { ResilientPhoto } from './ResilientPhoto';

interface CheatSheetProps {
  photos: PhotoMap;
  onJumpToChapter: (chapterIndex: number) => void;
}

export function CheatSheet({ photos, onJumpToChapter }: CheatSheetProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <section
      id="cheat-sheet"
      aria-labelledby="cheat-sheet-heading"
      className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-8 shadow-xs print-only-card scroll-mt-16 sm:scroll-mt-20 flex flex-col justify-between"
    >
      <div>
        {/* Section Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-zinc-100">
          <div>
            <p className="text-xs font-medium text-zinc-500">
              Kitchen Counter Reference · Twice Daily
            </p>
            <h2
              id="cheat-sheet-heading"
              className="font-display text-2xl font-bold text-zinc-900 mt-1"
            >
              Scoop &amp; Bowl Cheat Sheet
            </h2>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="no-print min-h-[44px] px-4 py-2 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-xs font-semibold text-zinc-700 flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4 text-zinc-500" aria-hidden="true" />
            <span>Print Card</span>
          </button>
        </div>

        {/* Part 1: Prepare & Mix in One Bowl */}
        <div className="mt-6">
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <h3 className="font-display text-base font-semibold text-zinc-900">
              01. Prepare in One Mixing Bowl
            </h3>
            <span className="text-xs text-zinc-500 font-mono tabular-nums">Per meal (AM &amp; PM)</span>
          </div>

          <div className="divide-y divide-zinc-100 border-y border-zinc-100">
            {/* Dry Food Row */}
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
                    1.5
                  </span>
                  <span className="text-sm font-semibold text-zinc-900">
                    Dry food in the clear cup
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-0.5">
                  1 full clear cup + ½ clear cup poured into a single bowl.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToChapter(1)}
                className="no-print min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>Step 2</span>
              </button>
            </div>

            {/* Wet Food Row */}
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-lg font-semibold text-red-600 tabular-nums">
                    1.0
                  </span>
                  <span className="text-sm font-semibold text-zinc-900">
                    Homemade wet food in the red scoop
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Add straight into the same bowl on top of the dry kibble.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToChapter(2)}
                className="no-print min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>Step 3</span>
              </button>
            </div>

            {/* Mix Row */}
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-lg font-semibold text-zinc-900 tabular-nums">
                    Mix
                  </span>
                  <span className="text-sm font-semibold text-zinc-900">
                    Stir thoroughly until evenly coated
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Fold from the bottom up so every piece of dry food gets coated.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToChapter(3)}
                className="no-print min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>Step 4</span>
              </button>
            </div>
          </div>
        </div>

        {/* Part 2: Divide Between Yuki & Jake */}
        <div className="mt-7">
          <h3 className="font-display text-base font-semibold text-zinc-900 mb-3">
            02. Divide Between Yuki &amp; Jake
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Yuki Portion */}
            <div className="rounded-xl bg-[#F8F9FA] p-4 border border-zinc-200/80 flex flex-col justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-zinc-200">
                  <ResilientPhoto
                    src={photos.yuki}
                    alt="Yuki, the black dog"
                    fallbackLabel="Yuki"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-display text-base font-bold text-zinc-900">Yuki</p>
                  <p className="text-xs text-zinc-500">Black dog · Second bowl</p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-200/70">
                <p className="font-mono text-sm font-semibold text-red-700 tabular-nums">
                  1 slightly heaping red scoop
                </p>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  Scoop from the mixed batch with the red scoop, gently mounded above the rim, into a second bowl.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onJumpToChapter(4)}
                className="no-print mt-2.5 self-start min-h-[44px] text-xs font-semibold text-red-700 hover:text-red-800 flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>Replay Yuki’s scoop</span>
              </button>
            </div>

            {/* Jake Portion */}
            <div className="rounded-xl bg-[#F8F9FA] p-4 border border-zinc-200/80 flex flex-col justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-zinc-200">
                  <ResilientPhoto
                    src={photos.jake}
                    alt="Jake, the brownish dog"
                    fallbackLabel="Jake"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-display text-base font-bold text-zinc-900">Jake</p>
                  <p className="text-xs text-zinc-500">Brownish dog · Mixing bowl</p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-200/70">
                <p className="font-mono text-sm font-semibold text-zinc-900 tabular-nums">
                  All remaining mixed food
                </p>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  Whatever stays in the original mixing bowl after scooping Yuki’s portion is Jake’s meal.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onJumpToChapter(5)}
                className="no-print mt-2.5 self-start min-h-[44px] text-xs font-semibold text-zinc-800 hover:text-red-700 flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>Replay Jake’s serving</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Batch Ratio Bar + Schedule Footer */}
      <div className="mt-6 pt-5 border-t border-zinc-100">
        <div className="flex items-center justify-between text-xs text-zinc-500 mb-2">
          <span className="font-medium text-zinc-700">Batch Split Visual</span>
          <span className="font-mono tabular-nums">1.5 dry + 1.0 wet → 2 bowls</span>
        </div>
        <div className="h-3 w-full rounded-full overflow-hidden bg-zinc-100 flex">
          <div
            className="h-full bg-red-600"
            style={{ width: '42%' }}
            title="Yuki: 1 slightly heaping red scoop"
          />
          <div
            className="h-full bg-zinc-800 border-l-2 border-white"
            style={{ width: '58%' }}
            title="Jake: Remaining mixture"
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-red-600 inline-block" aria-hidden="true" />
              Yuki (1 slightly heaping scoop)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-zinc-800 inline-block" aria-hidden="true" />
              Jake (Remainder)
            </span>
          </div>
          <div className="flex items-center gap-3 text-zinc-500">
            <span className="inline-flex items-center gap-1">
              <Sun className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" /> Morning
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Moon className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" /> Evening
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
