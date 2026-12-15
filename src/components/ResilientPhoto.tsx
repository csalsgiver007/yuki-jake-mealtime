import { useState, useEffect } from 'react';
import { Camera } from 'lucide-react';

interface ResilientPhotoProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
}

export function ResilientPhoto({
  src,
  alt,
  fallbackLabel,
  className = '',
}: ResilientPhotoProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-zinc-100 to-zinc-200 text-zinc-500 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Camera className="w-7 h-7 mb-2 text-zinc-400" aria-hidden="true" />
        <span className="text-xs font-medium text-zinc-600">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
