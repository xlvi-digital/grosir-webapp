import { useState } from 'react';
import { Package } from 'lucide-react';

interface GambarAmanProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
}

export function GambarAman({ src, alt, className = '', containerClassName = '' }: GambarAmanProps) {
  const [gagal, setGagal] = useState(false);

  if (gagal || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-hutan-50 to-stone-100 text-hutan-700 ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <Package className="h-8 w-8 opacity-60" aria-hidden="true" />
        <span className="mt-1.5 max-w-[80%] truncate text-center text-xs text-stone-500">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setGagal(true)}
      className={className}
    />
  );
}
