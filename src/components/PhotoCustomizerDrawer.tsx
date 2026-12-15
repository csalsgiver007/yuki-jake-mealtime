import { useState, useRef } from 'react';
import { X, Upload, RotateCcw, Check, AlertCircle } from 'lucide-react';
import { PHOTO_SLOTS, type PhotoMap, type PhotoSlotId } from '../data/tutorialData';
import { compressImageFile } from '../utils/photoStore';
import { ResilientPhoto } from './ResilientPhoto';

interface PhotoCustomizerDrawerProps {
  isOpen: boolean;
  photos: PhotoMap;
  customSlotIds: Set<PhotoSlotId>;
  onClose: () => void;
  onUploadPhoto: (slotId: PhotoSlotId, dataUrl: string) => Promise<void>;
  onResetSlot: (slotId: PhotoSlotId) => Promise<void>;
  onResetAll: () => Promise<void>;
}

export function PhotoCustomizerDrawer({
  isOpen,
  photos,
  customSlotIds,
  onClose,
  onUploadPhoto,
  onResetSlot,
  onResetAll,
}: PhotoCustomizerDrawerProps) {
  const [busySlot, setBusySlot] = useState<PhotoSlotId | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<PhotoSlotId | null>(null);
  const fileInputRefs = useRef<Partial<Record<PhotoSlotId, HTMLInputElement | null>>>({});

  if (!isOpen) return null;

  const handleFile = async (slotId: PhotoSlotId, file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setBusySlot(slotId);
    try {
      const compressedDataUrl = await compressImageFile(file);
      await onUploadPhoto(slotId, compressedDataUrl);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to upload that image.');
    } finally {
      setBusySlot(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-drawer-title"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-xl bg-white max-h-[88dvh] sm:max-h-full sm:h-full rounded-t-3xl sm:rounded-none shadow-2xl flex flex-col border-t sm:border-t-0 sm:border-l border-zinc-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile bottom-sheet grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
          <span className="w-10 h-1.5 rounded-full bg-zinc-300" aria-hidden="true" />
        </div>

        {/* Drawer Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-5 border-b border-zinc-200 flex items-start justify-between gap-4">
          <div>
            <h2 id="photo-drawer-title" className="font-display text-xl font-bold text-zinc-900">
              Your Photos in the Tutorial
            </h2>
            <p className="text-xs text-zinc-500 mt-1">
              Drop in your own photos of Yuki, Jake, food, and scoops—changes update the animated video immediately and save locally.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo customizer"
            className="min-h-[44px] min-w-[44px] rounded-xl border border-zinc-200 hover:bg-zinc-50 text-zinc-600 flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Inline Error Alert */}
        {errorMsg && (
          <div className="mx-6 mt-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Scrollable 6-Slot Photo Grid */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {PHOTO_SLOTS.map((slot) => {
            const isCustom = customSlotIds.has(slot.id);
            const isBusy = busySlot === slot.id;
            const isDragOver = dragOverSlot === slot.id;

            return (
              <div
                key={slot.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverSlot(slot.id);
                }}
                onDragLeave={() => setDragOverSlot(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverSlot(null);
                  handleFile(slot.id, e.dataTransfer.files?.[0]);
                }}
                className={`rounded-2xl border p-3.5 transition-colors flex flex-col sm:flex-row items-start sm:items-center gap-4 ${
                  isDragOver
                    ? 'border-red-500 bg-red-50/50'
                    : 'border-zinc-200 bg-[#F8F9FA]'
                }`}
              >
                <div className="w-full sm:w-28 aspect-[4/3] rounded-xl overflow-hidden border border-zinc-200 bg-white shrink-0">
                  <ResilientPhoto
                    src={photos[slot.id]}
                    alt={slot.label}
                    fallbackLabel={slot.label}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-zinc-900">{slot.label}</h3>
                    {isCustom && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <Check className="w-3 h-3" aria-hidden="true" /> Custom
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5 leading-snug">{slot.description}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <input
                      ref={(el) => {
                        fileInputRefs.current[slot.id] = el;
                      }}
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        handleFile(slot.id, e.target.files?.[0]);
                        e.currentTarget.value = '';
                      }}
                    />

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => fileInputRefs.current[slot.id]?.click()}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isBusy ? 'Saving...' : isCustom ? 'Replace Photo' : 'Upload Photo'}</span>
                    </button>

                    {isCustom && (
                      <button
                        type="button"
                        onClick={() => onResetSlot(slot.id)}
                        className="min-h-[40px] px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-medium text-zinc-600 flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Use Default</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Drawer Footer */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 pb-safe border-t border-zinc-200 bg-[#F8F9FA] flex items-center justify-between gap-3">
          {customSlotIds.size > 0 ? (
            <button
              type="button"
              onClick={onResetAll}
              className="min-h-[44px] px-3 py-2 text-xs font-medium text-zinc-600 hover:text-red-700 transition-colors"
            >
              Reset all to starter visuals
            </button>
          ) : (
            <span className="text-xs text-zinc-500">Drag &amp; drop any photo onto a slot above</span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
