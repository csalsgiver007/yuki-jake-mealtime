import { Play, ImagePlus } from 'lucide-react';
import { REAL_KITCHEN_GALLERY, type PhotoMap } from '../data/tutorialData';
import { ResilientPhoto } from './ResilientPhoto';

interface RealGearReferenceProps {
  photos: PhotoMap;
  onJumpToChapter: (chapterIndex: number) => void;
  onOpenPhotos: () => void;
}

export function RealGearReference({
  photos,
  onJumpToChapter,
  onOpenPhotos,
}: RealGearReferenceProps) {
  return (
    <section
      id="real-gear"
      aria-labelledby="real-gear-heading"
      className="no-print bg-white border border-zinc-200 rounded-2xl p-4 sm:p-8 shadow-xs scroll-mt-16 sm:scroll-mt-20 flex flex-col justify-between h-full"
    >
      <div>
        <div className="flex items-start justify-between gap-3 pb-5 border-b border-zinc-100">
          <div>
            <p className="text-xs font-medium text-zinc-500">
              Real-Life Kitchen Spotting Guide
            </p>
            <h2
              id="real-gear-heading"
              className="font-display text-2xl font-bold text-zinc-900 mt-1"
            >
              Real Dogs &amp; Scoops
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenPhotos}
            className="min-h-[44px] px-3 py-1.5 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-xs font-semibold text-zinc-700 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImagePlus className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
            <span>Edit Photos</span>
          </button>
        </div>

        <p className="mt-4 text-xs text-zinc-600 leading-relaxed">
          Match the animated guide directly to what’s on the kitchen counter. Tap any real photo to jump straight to that step in the tutorial.
        </p>

        {/* 2×3 Crisp Real Photo Reference Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3.5">
          {REAL_KITCHEN_GALLERY.map((item) => {
            const imgSrc = item.slotId ? photos[item.slotId] : item.src;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onJumpToChapter(item.chapterIndex)}
                className="group text-left rounded-xl border border-zinc-200 bg-[#F8F9FA] overflow-hidden hover:border-red-300 hover:shadow-xs transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-red-600"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100">
                  <ResilientPhoto
                    src={imgSrc}
                    alt={item.title}
                    fallbackLabel={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-zinc-950/75 text-white flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <Play className="w-3 h-3 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-bold text-zinc-900 truncate">{item.title}</p>
                  <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug line-clamp-2">
                    {item.caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer note */}
      <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
        <span>Clear angled cup + Bright red scoop</span>
        <span className="font-mono text-[11px] text-zinc-400">6 reference shots</span>
      </div>
    </section>
  );
}
